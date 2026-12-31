package example.shop.operations;

import static org.assertj.core.api.Assertions.assertThat;

import example.shop.TestDatabase;
import io.micrometer.core.instrument.MeterRegistry;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.regex.MatchResult;
import java.util.regex.Pattern;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

/** An overview that asks for a renamed measurement stays empty, and an empty chart looks like a quiet day. */
@SpringBootTest
@Import(TestDatabase.class)
@AutoConfigureMockMvc
class StartOverviewTest {

    private static final Path OVERVIEW = Path.of("../operations/start-overview.json");

    /** The name of a measurement stands before the braces that choose the service. */
    private static final Pattern MEASUREMENT = Pattern.compile("([a-z_]+)\\{service_name=");

    @Autowired
    private MockMvcTester mvc;

    @Autowired
    private MeterRegistry meterRegistry;

    @Test
    void theServiceMeasuresEverythingThatTheOverviewShows() throws Exception {
        assertThat(mvc.get().uri("/api/products")).hasStatusOk();
        assertThat(measurementsOfTheOverview()).isNotEmpty().allSatisfy(measurement ->
                assertThat(measurementsOfTheService()).anyMatch(measurement::startsWith));
    }

    private static Stream<String> measurementsOfTheOverview() throws Exception {
        return MEASUREMENT.matcher(Files.readString(OVERVIEW)).results().map((MatchResult found) -> found.group(1));
    }

    /** The store of the metrics adds the unit at the end of each name. */
    private Stream<String> measurementsOfTheService() {
        return meterRegistry.getMeters().stream().map(meter -> meter.getId().getName().replace('.', '_'));
    }
}
