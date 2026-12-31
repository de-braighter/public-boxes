package example.hexagon;

import java.util.Collection;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Standalone Java 21 Hexagonal Building Blocks (arch-ports-and-adapters).
 * Zero external framework dependencies; split into domain/, port/{in,out}/, and adapter/.
 */
public final class PortsAndAdaptersStarter {

    private PortsAndAdaptersStarter() {}

    public enum SortDirection {
        ASC,
        DESC
    }

    public record PaginationSlice(int pageNumber, int pageSize, long totalCount) {}

    public record SortCriteria(String sortBy, SortDirection sortDirection) {}

    public record SearchRequest(
            PaginationSlice pagination,
            SortCriteria sorting,
            Map<String, Object> parameters) {}

    public record SearchResponse<EntityType>(
            PaginationSlice pagination,
            SortCriteria sorting,
            List<EntityType> data) {

        public static <EntityType> SearchResponse<EntityType> of(
                SearchResponse<?> sourceResponse,
                List<EntityType> mappedData) {
            return new SearchResponse<>(
                    sourceResponse.pagination(),
                    sourceResponse.sorting(),
                    mappedData);
        }
    }

    // --- Single-Operation In-Ports (port/in/*UseCase) ---

    public interface CreateUseCase<EntityType> {
        EntityType create(EntityType entity);
    }

    public interface CreateAllUseCase<EntityType> {
        Collection<EntityType> createAll(Collection<EntityType> entities);
    }

    public interface ReadUseCase<EntityType, IdentifierType> {
        EntityType read(IdentifierType entityId);
    }

    public interface UpdateUseCase<EntityType> {
        EntityType update(EntityType entity);
    }

    public interface UpdateAllUseCase<EntityType> {
        Collection<EntityType> updateAll(Collection<EntityType> entities);
    }

    public interface DeleteUseCase<IdentifierType> {
        void delete(IdentifierType entityId);
    }

    public interface DeleteAllUseCase<IdentifierType> {
        void deleteAll(Collection<IdentifierType> entityIds);
    }

    public interface SearchUseCase<EntityType> {
        SearchResponse<EntityType> search(SearchRequest searchCriteria);
    }

    public interface ApplyUseCase<CommandType> {
        void apply(CommandType command);
    }

    // --- Single-Operation Out-Ports (port/out/*OutPort) ---

    public interface CreateOutPort<EntityType> {
        EntityType create(EntityType entity);
    }

    public interface CreateAllOutPort<EntityType> {
        Collection<EntityType> createAll(Collection<EntityType> entities);
    }

    public interface ReadOutPort<EntityType, IdentifierType> {
        Optional<EntityType> read(IdentifierType entityId);
    }

    public interface UpdateOutPort<EntityType> {
        EntityType update(EntityType entity);
    }

    public interface UpdateAllOutPort<EntityType> {
        Collection<EntityType> updateAll(Collection<EntityType> entities);
    }

    public interface DeleteOutPort<IdentifierType> {
        void delete(IdentifierType entityId);
    }

    public interface DeleteAllOutPort<IdentifierType> {
        void deleteAll(Collection<IdentifierType> entityIds);
    }

    public interface SearchOutPort<EntityType> {
        SearchResponse<EntityType> search(SearchRequest searchCriteria);
    }

    public interface ApplyOutPort<CommandType> {
        void apply(CommandType command);
    }

    public interface MessageSendOutPort {
        void send(String topicName, String messageId, Object payload);
    }

    // --- Directional Mappers (Left = Domain, Right = Infrastructure) ---

    public interface Mapper<InputModel, OutputModel> {
        OutputModel map(InputModel input);

        default List<OutputModel> mapAll(Collection<InputModel> inputs) {
            if (inputs == null) {
                return Collections.emptyList();
            }
            return inputs.stream().map(this::map).toList();
        }
    }

    public interface BiDirectionalMapper<LeftModel, RightModel> {
        RightModel toRight(LeftModel domainModel);

        LeftModel toLeft(RightModel infraModel);

        default List<RightModel> toRights(Collection<LeftModel> domainModels) {
            if (domainModels == null) {
                return Collections.emptyList();
            }
            return domainModels.stream().map(this::toRight).toList();
        }

        default List<LeftModel> toLefts(Collection<RightModel> infraModels) {
            if (infraModels == null) {
                return Collections.emptyList();
            }
            return infraModels.stream().map(this::toLeft).toList();
        }
    }

    // --- Transport-Agnostic Semantic Domain Exceptions ---

    public record ValidationFieldError(String entity, String property, String message) {}

    public abstract static class DomainRuntimeException extends RuntimeException {
        private final String errorCode;

        protected DomainRuntimeException(String errorCode, String message) {
            super(message);
            this.errorCode = errorCode;
        }

        public String errorCode() {
            return errorCode;
        }
    }

    public static final class ResourceNotFoundException extends DomainRuntimeException {
        private ResourceNotFoundException(Object resourceId) {
            super("resource.not.found", "Resource with id '" + resourceId + "' not found.");
        }

        public static ResourceNotFoundException of(Object resourceId) {
            return new ResourceNotFoundException(resourceId);
        }
    }

    public static final class DomainValidationException extends DomainRuntimeException {
        private final List<ValidationFieldError> errors;

        private DomainValidationException(List<ValidationFieldError> errors) {
            super("validation.failed", "Domain validation failed.");
            this.errors = List.copyOf(errors);
        }

        public static DomainValidationException of(List<ValidationFieldError> errors) {
            return new DomainValidationException(errors);
        }

        public List<ValidationFieldError> errors() {
            return errors;
        }
    }

    // --- Reference Optional -> Entity Read Domain Service ---

    public static final class ReadDomainService<EntityType, IdentifierType>
            implements ReadUseCase<EntityType, IdentifierType> {
        private final ReadOutPort<EntityType, IdentifierType> readOutPort;

        public ReadDomainService(ReadOutPort<EntityType, IdentifierType> readOutPort) {
            this.readOutPort = readOutPort;
        }

        @Override
        public EntityType read(IdentifierType entityId) {
            return readOutPort
                    .read(entityId)
                    .orElseThrow(() -> ResourceNotFoundException.of(entityId));
        }
    }
}
