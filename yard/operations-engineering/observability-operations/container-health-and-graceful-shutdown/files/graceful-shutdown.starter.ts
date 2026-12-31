import type http from "node:http";

export interface GracefulShutdownCoordinator {
  readonly isReady: () => boolean;
  readonly initiateGracefulShutdown: () => Promise<void>;
}

export function createGracefulShutdownCoordinator(options: {
  readonly httpServer: http.Server;
  readonly drainTimeoutMs?: number;
  readonly onCleanupResources?: () => Promise<void>;
}): GracefulShutdownCoordinator {
  const { httpServer, drainTimeoutMs = 15_000, onCleanupResources } = options;
  let readyState = true;
  let shutdownPromise: Promise<void> | undefined;

  const executeDrain = async (): Promise<void> => {
    readyState = false;
    await Promise.race([
      new Promise<void>((resolve) => {
        httpServer.close(() => resolve());
      }),
      new Promise<void>((resolve) => {
        const timer = setTimeout(() => resolve(), drainTimeoutMs);
        timer.unref();
      }),
    ]);
    if (onCleanupResources) {
      await onCleanupResources();
    }
  };

  return {
    isReady: () => readyState,
    initiateGracefulShutdown: () => {
      if (!shutdownPromise) {
        shutdownPromise = executeDrain();
      }
      return shutdownPromise;
    },
  };
}
