package com.smart_mandi.config;

import java.net.URI;
import java.util.Map;

/**
 * Applies Railway runtime values before Spring starts.
 * A {@code SERVER_PORT} variable overrides {@code server.port} in
 * application.properties, so the platform {@code PORT} has to be set as a
 * system property. Railway MySQL URLs use the {@code mysql://} scheme, which
 * the JDBC driver rejects.
 */
public final class RailwayRuntime {

    private RailwayRuntime() {
    }

    public static void apply() {
        String port = System.getenv("PORT");
        if (hasText(port)) {
            System.setProperty("server.port", port.trim());
        }

        DataSourceSettings settings = resolveDataSource(System.getenv());
        if (settings == null) {
            return;
        }
        System.setProperty("spring.datasource.url", settings.url());
        if (hasText(settings.username())) {
            System.setProperty("spring.datasource.username", settings.username());
        }
        if (settings.password() != null) {
            System.setProperty("spring.datasource.password", settings.password());
        }
        System.setProperty("spring.datasource.hikari.maximum-pool-size", "5");
        System.out.println("Using MySQL at " + settings.host() + ":" + settings.port() + "/" + settings.database());
    }

    static DataSourceSettings resolveDataSource(Map<String, String> env) {
        String rawUrl = first(env, "DB_URL", "SPRING_DATASOURCE_URL", "MYSQL_URL", "DATABASE_URL");
        String username = first(env, "DB_USERNAME", "SPRING_DATASOURCE_USERNAME", "MYSQLUSER", "MYSQL_USER");
        String password = first(env, "DB_PASSWORD", "SPRING_DATASOURCE_PASSWORD", "MYSQLPASSWORD", "MYSQL_PASSWORD");

        String hostFromPlugin = first(env, "MYSQLHOST", "MYSQL_HOST");
        if (hasText(rawUrl) && (rawUrl.startsWith("mysql://") || rawUrl.startsWith("mysql:"))) {
            return fromMysqlUrl(rawUrl, username, password);
        }
        if (isLocal(rawUrl) && hasText(hostFromPlugin)) {
            String port = first(env, "MYSQLPORT", "MYSQL_PORT");
            if (!hasText(port)) {
                port = "3306";
            }
            String database = first(env, "MYSQLDATABASE", "MYSQL_DATABASE");
            if (!hasText(database)) {
                database = "railway";
            }
            String jdbc = ensureParams("jdbc:mysql://" + hostFromPlugin.trim() + ":" + port.trim() + "/" + database.trim());
            return new DataSourceSettings(jdbc, username, password, hostFromPlugin.trim(), port.trim(), database.trim());
        }
        if (hasText(rawUrl) && rawUrl.startsWith("jdbc:mysql:") && !isLocal(rawUrl)) {
            String jdbc = ensureParams(rawUrl.trim());
            return describe(jdbc, username, password);
        }
        return null;
    }

    private static DataSourceSettings fromMysqlUrl(String mysqlUrl, String fallbackUser, String fallbackPassword) {
        URI uri = URI.create(mysqlUrl.trim());
        if (!hasText(uri.getHost())) {
            throw new IllegalStateException("DB_URL is missing a database host.");
        }
        String port = uri.getPort() == -1 ? "3306" : Integer.toString(uri.getPort());
        String database = uri.getPath() == null ? "" : uri.getPath();
        if (database.startsWith("/")) {
            database = database.substring(1);
        }
        int query = database.indexOf('?');
        if (query >= 0) {
            database = database.substring(0, query);
        }
        if (!hasText(database)) {
            database = "railway";
        }

        String username = fallbackUser;
        String password = fallbackPassword;
        String userInfo = uri.getUserInfo();
        if (hasText(userInfo)) {
            int colon = userInfo.indexOf(':');
            if (colon < 0) {
                username = userInfo;
            } else {
                username = userInfo.substring(0, colon);
                password = userInfo.substring(colon + 1);
            }
        }

        String jdbc = "jdbc:mysql://" + uri.getHost() + ":" + port + "/" + database;
        if (hasText(uri.getRawQuery())) {
            jdbc = jdbc + "?" + uri.getRawQuery();
        }
        return new DataSourceSettings(ensureParams(jdbc), username, password, uri.getHost(), port, database);
    }

    private static DataSourceSettings describe(String jdbc, String username, String password) {
        String withoutScheme = jdbc.substring("jdbc:mysql://".length());
        int slash = withoutScheme.indexOf('/');
        String hostPort = slash >= 0 ? withoutScheme.substring(0, slash) : withoutScheme;
        String database = slash >= 0 ? withoutScheme.substring(slash + 1) : "railway";
        int query = database.indexOf('?');
        if (query >= 0) {
            database = database.substring(0, query);
        }
        String host = hostPort;
        String port = "3306";
        int colon = hostPort.lastIndexOf(':');
        if (colon > 0 && !hostPort.contains("]")) {
            host = hostPort.substring(0, colon);
            port = hostPort.substring(colon + 1);
        }
        return new DataSourceSettings(jdbc, username, password, host, port, database);
    }

    static String ensureParams(String jdbcUrl) {
        StringBuilder extra = new StringBuilder();
        if (!jdbcUrl.contains("allowPublicKeyRetrieval=")) {
            extra.append("&allowPublicKeyRetrieval=true");
        }
        if (!jdbcUrl.contains("serverTimezone=")) {
            extra.append("&serverTimezone=UTC");
        }
        if (!jdbcUrl.contains("useSSL=")) {
            boolean publicProxy = jdbcUrl.contains("rlwy.net") || jdbcUrl.contains(".proxy.");
            extra.append(publicProxy ? "&useSSL=true" : "&useSSL=false");
        }
        if (extra.isEmpty()) {
            return jdbcUrl;
        }
        String suffix = extra.substring(1);
        return jdbcUrl.contains("?") ? jdbcUrl + "&" + suffix : jdbcUrl + "?" + suffix;
    }

    private static boolean isLocal(String url) {
        if (!hasText(url)) {
            return true;
        }
        String lower = url.toLowerCase();
        return lower.contains("localhost") || lower.contains("127.0.0.1");
    }

    private static String first(Map<String, String> env, String... keys) {
        for (String key : keys) {
            String value = env.get(key);
            if (hasText(value)) {
                return value.trim();
            }
        }
        return null;
    }

    private static boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    record DataSourceSettings(String url, String username, String password, String host, String port, String database) {
    }
}
