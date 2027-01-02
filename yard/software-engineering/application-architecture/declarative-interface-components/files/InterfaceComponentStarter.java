package example.icomponent;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.lang.invoke.MethodHandles;
import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/**
 * Standalone Java 21 Declarative Interface Component Engine (icomponent).
 * Creates validated, O(1)-dispatched dynamic proxies directly from @Handler-annotated interfaces.
 */
public final class InterfaceComponentStarter {

    private InterfaceComponentStarter() {}

    @Retention(RetentionPolicy.RUNTIME)
    @Target({ElementType.METHOD, ElementType.TYPE})
    public @interface Handler {
        String value();
    }

    public record MethodMetadata(Class<?> sourceInterface, Method sourceMethod, String handlerName) {}

    public record ClassMetadata(Class<?> sourceInterface, List<MethodMetadata> methods) {}

    @FunctionalInterface
    public interface MethodHandler {
        Object handle(Object[] arguments, MethodMetadata methodMetadata);
    }

    @FunctionalInterface
    public interface MethodHandlerResolver {
        MethodHandler resolve(MethodMetadata methodMetadata);
    }

    @FunctionalInterface
    public interface ClassMetadataValidator {
        void validate(ClassMetadata classMetadata);
    }

    public static final class ClassMetadataValidationException extends RuntimeException {
        public ClassMetadataValidationException(String message) {
            super(message);
        }
    }

    public static final class UnsupportedMethodHandler implements MethodHandler {
        @Override
        public Object handle(Object[] arguments, MethodMetadata methodMetadata) {
            throw new UnsupportedOperationException(
                    "Operation '"
                            + methodMetadata.sourceInterface().getSimpleName()
                            + "."
                            + methodMetadata.sourceMethod().getName()
                            + "' is not supported.");
        }
    }

    public static ClassMetadata extractClassMetadata(Class<?> interfaceClass) {
        if (!interfaceClass.isInterface() || interfaceClass.isAnnotation()) {
            throw new ClassMetadataValidationException(
                    interfaceClass.getName() + " must be a standard Java interface.");
        }
        Handler typeAnnotation = interfaceClass.getAnnotation(Handler.class);
        List<MethodMetadata> methods =
                Arrays.stream(interfaceClass.getMethods())
                        .filter(method -> !method.isDefault() && method.getDeclaringClass() != Object.class)
                        .map(method -> buildMethodMetadata(interfaceClass, method, typeAnnotation))
                        .toList();
        return new ClassMetadata(interfaceClass, methods);
    }

    private static MethodMetadata buildMethodMetadata(
            Class<?> interfaceClass,
            Method method,
            Handler typeAnnotation) {
        Handler methodAnnotation = method.getAnnotation(Handler.class);
        String resolvedName =
                methodAnnotation != null
                        ? methodAnnotation.value()
                        : (typeAnnotation != null ? typeAnnotation.value() : "");
        return new MethodMetadata(interfaceClass, method, resolvedName);
    }

    public static final class InterfaceComponentProxyFactory {
        private final List<MethodHandlerResolver> orderedResolvers;
        private final List<ClassMetadataValidator> validators;

        public InterfaceComponentProxyFactory(
                Map<String, MethodHandler> handlersByName,
                List<ClassMetadataValidator> customValidators,
                MethodHandler fallbackHandler) {
            Objects.requireNonNull(handlersByName, "handlersByName");
            List<MethodHandlerResolver> resolvers = new ArrayList<>();
            resolvers.add(meta -> meta.handlerName().isEmpty() ? null : handlersByName.get(meta.handlerName()));
            if (fallbackHandler != null) {
                resolvers.add(meta -> fallbackHandler);
            }
            this.orderedResolvers = List.copyOf(resolvers);
            this.validators = customValidators == null ? List.of() : List.copyOf(customValidators);
        }

        @SuppressWarnings("unchecked")
        public <ContractType> ContractType createProxy(Class<ContractType> interfaceClass) {
            ClassMetadata metadata = extractClassMetadata(interfaceClass);
            for (ClassMetadataValidator validator : validators) {
                validator.validate(metadata);
            }
            Map<Method, MethodHandler> handlerByMethod = buildHandlerMap(metadata);
            Map<Method, MethodMetadata> metadataByMethod = new HashMap<>();
            for (MethodMetadata item : metadata.methods()) {
                metadataByMethod.put(item.sourceMethod(), item);
            }

            InvocationHandler interceptor =
                    (proxyInstance, method, rawArgs) ->
                            dispatchInvocation(
                                    new InvocationContext(proxyInstance, method, rawArgs),
                                    interfaceClass,
                                    new DispatchTables(handlerByMethod, metadataByMethod));

            return (ContractType)
                    Proxy.newProxyInstance(
                            interfaceClass.getClassLoader(),
                            new Class<?>[] {interfaceClass},
                            interceptor);
        }

        private Map<Method, MethodHandler> buildHandlerMap(ClassMetadata metadata) {
            Map<Method, MethodHandler> handlerMap = new HashMap<>();
            for (MethodMetadata methodMeta : metadata.methods()) {
                MethodHandler matched =
                        orderedResolvers.stream()
                                .map(resolver -> resolver.resolve(methodMeta))
                                .filter(Objects::nonNull)
                                .findFirst()
                                .orElseThrow(
                                        () ->
                                                new ClassMetadataValidationException(
                                                        "No MethodHandler found for "
                                                                + methodMeta.sourceMethod().getName()));
                handlerMap.put(methodMeta.sourceMethod(), matched);
            }
            return Map.copyOf(handlerMap);
        }
    }

    private record InvocationContext(Object proxyInstance, Method method, Object[] rawArguments) {}

    private record DispatchTables(
            Map<Method, MethodHandler> handlerByMethod,
            Map<Method, MethodMetadata> metadataByMethod) {}

    private static Object dispatchInvocation(
            InvocationContext invocation,
            Class<?> interfaceClass,
            DispatchTables tables)
            throws Throwable {
        Method method = invocation.method();
        Object[] safeArguments =
                invocation.rawArguments() == null ? new Object[0] : invocation.rawArguments();
        if (method.isDefault()) {
            return MethodHandles.privateLookupIn(interfaceClass, MethodHandles.lookup())
                    .unreflectSpecial(method, interfaceClass)
                    .bindTo(invocation.proxyInstance())
                    .invokeWithArguments(safeArguments);
        }
        if ("toString".equals(method.getName()) && method.getParameterCount() == 0) {
            return "InterfaceComponent(" + interfaceClass.getSimpleName() + ")";
        }
        if ("hashCode".equals(method.getName()) && method.getParameterCount() == 0) {
            return System.identityHashCode(invocation.proxyInstance());
        }
        if ("equals".equals(method.getName()) && method.getParameterCount() == 1) {
            return invocation.proxyInstance() == safeArguments[0];
        }
        MethodHandler handler = tables.handlerByMethod().get(method);
        MethodMetadata metadata = tables.metadataByMethod().get(method);
        return handler.handle(safeArguments, metadata);
    }
}
