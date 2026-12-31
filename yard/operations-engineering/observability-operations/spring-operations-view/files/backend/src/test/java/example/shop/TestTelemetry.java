package example.shop;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.testcontainers.grafana.LgtmStackContainer;
import org.testcontainers.images.builder.Transferable;
import org.testcontainers.utility.MountableFile;

/** Grafana with the start overview, for work on this computer. The log of the start names its address. */
@TestConfiguration(proxyBeanMethods = false)
public class TestTelemetry {

    private static final String DASHBOARD = "/otel-lgtm/start-overview.json";
    private static final String DASHBOARD_PROVIDER = """
            apiVersion: 1
            providers:
              - name: Start overview
                type: file
                options:
                  path: %s
            """.formatted(DASHBOARD);

    @Bean
    @ServiceConnection
    LgtmStackContainer grafana() {
        return new LgtmStackContainer("grafana/otel-lgtm:0.44.0")
                .withCopyFileToContainer(MountableFile.forHostPath("../operations/start-overview.json"), DASHBOARD)
                .withCopyToContainer(
                        Transferable.of(DASHBOARD_PROVIDER),
                        "/otel-lgtm/grafana/conf/provisioning/dashboards/start-overview.yaml");
    }
}
