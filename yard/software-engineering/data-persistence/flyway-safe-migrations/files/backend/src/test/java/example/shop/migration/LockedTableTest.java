package example.shop.migration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import example.shop.TestDatabase;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Stream;
import javax.sql.DataSource;
import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.Location;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.junit.jupiter.api.Timeout.ThreadMode;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.ImportAutoConfiguration;
import org.springframework.boot.flyway.autoconfigure.FlywayAutoConfiguration;
import org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.testcontainers.service.connection.ServiceConnectionAutoConfiguration;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

/** Runs the migrations with the settings of the application, on a database of their own. */
@SpringBootTest(webEnvironment = WebEnvironment.NONE)
class LockedTableTest {

    @Configuration(proxyBeanMethods = false)
    @Import(TestDatabase.class)
    @ImportAutoConfiguration({
        ServiceConnectionAutoConfiguration.class,
        DataSourceAutoConfiguration.class,
        FlywayAutoConfiguration.class
    })
    static class DatabaseOnly {}

    private static final int LONGEST_WAIT_SECONDS = 30;

    @Autowired
    private DataSource dataSource;

    @Autowired
    private Flyway flyway;

    @Test
    @Timeout(value = LONGEST_WAIT_SECONDS, threadMode = ThreadMode.SEPARATE_THREAD)
    void aMigrationGivesUpWhenATableIsInUse(@TempDir Path folder) throws Exception {
        Files.writeString(folder.resolve("V999999__change_a_table_in_use.sql"),
                "alter table product add column in_use text;");
        var settings = flyway.getConfiguration();
        var release = Flyway.configure()
                .configuration(settings)
                .locations(withFolder(settings.getLocations(), folder))
                .load();
        try (var reader = dataSource.getConnection()) {
            reader.setAutoCommit(false);
            reader.createStatement().execute("select * from product");
            assertThatThrownBy(release::migrate).hasMessageContaining("lock timeout");
        }
    }

    /** PostgreSQL keeps an index that broke off while it was built, and no query uses it. */
    @Test
    void everyIndexWasBuiltToItsEnd() {
        var brokenIndexes = JdbcClient.create(dataSource)
                .sql("select indexrelid::regclass::text from pg_index where not indisvalid")
                .query(String.class)
                .list();
        assertThat(brokenIndexes).isEmpty();
    }

    private static Location[] withFolder(Location[] locations, Path folder) {
        return Stream.concat(Stream.of(locations), Stream.of(Location.fromPath("filesystem:", folder.toString())))
                .toArray(Location[]::new);
    }
}
