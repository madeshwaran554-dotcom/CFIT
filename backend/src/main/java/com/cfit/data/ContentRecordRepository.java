package com.cfit.data;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.*;

@Repository
public class ContentRecordRepository {
    private static final Set<String> COLLECTIONS = Set.of("feedback", "issues", "features", "notifications");
    private static final RowMapper<ContentRecord> ROW_MAPPER = (result, rowNumber) ->
            new ContentRecord(result.getString("id"), result.getString("collection_name"),
                    result.getString("owner_id"), result.getString("data"));
    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public ContentRecordRepository(JdbcTemplate jdbcTemplate, ObjectMapper objectMapper) {
        this.jdbcTemplate = jdbcTemplate;
        this.objectMapper = objectMapper;
    }

    public List<ContentRecord> findByCollectionNameOrderByIdDesc(String collectionName) {
        String table = tableName(collectionName);
        return jdbcTemplate.query("SELECT id, owner_id, data, '" + collectionName + "' AS collection_name FROM "
                + table + " ORDER BY id DESC", ROW_MAPPER);
    }

    public ContentRecordsPage findPage(
            String collectionName, String ownerId, int page, int size, String sort, String direction,
            String status, String category, String priority, String severity, String search) {
        String table = tableName(collectionName);
        Map<String, String> sortColumns = sortColumns(collectionName);
        String sortColumn = sortColumns.get(sort);
        if (sortColumn == null || !Set.of("asc", "desc").contains(direction.toLowerCase(Locale.ROOT))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported sort field or direction");
        }
        Map<String, String> filters = filterColumns(collectionName);
        StringBuilder where = new StringBuilder(" WHERE TRUE");
        List<Object> parameters = new ArrayList<>();
        if (ownerId != null) {
            where.append(" AND owner_id = ?");
            parameters.add(ownerId);
        }
        addFilter(where, parameters, filters, "status", status);
        addFilter(where, parameters, filters, "category", category);
        addFilter(where, parameters, filters, "priority", priority);
        addFilter(where, parameters, filters, "severity", severity);
        if (search != null && !search.isBlank()) {
            where.append(" AND LOWER(data) LIKE ?");
            parameters.add("%" + search.trim().toLowerCase(Locale.ROOT) + "%");
        }
        Long count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM " + table + where, Long.class, parameters.toArray());
        List<Object> pageParameters = new ArrayList<>(parameters);
        pageParameters.add(size);
        pageParameters.add((long) page * size);
        String query = "SELECT id, owner_id, data, '" + collectionName + "' AS collection_name FROM "
                + table + where + " ORDER BY " + sortColumn + " " + direction.toUpperCase(Locale.ROOT)
                + ", id ASC LIMIT ? OFFSET ?";
        List<ContentRecord> content = jdbcTemplate.query(query, ROW_MAPPER, pageParameters.toArray());
        return new ContentRecordsPage(content, count == null ? 0 : count);
    }

    public Optional<ContentRecord> findByIdAndCollectionName(String id, String collectionName) {
        String table = tableName(collectionName);
        List<ContentRecord> results = jdbcTemplate.query(
                "SELECT id, owner_id, data, '" + collectionName + "' AS collection_name FROM " + table + " WHERE id = ?",
                ROW_MAPPER, id);
        return results.stream().findFirst();
    }

    public ContentRecord save(ContentRecord record) {
        String table = tableName(record.getCollectionName());
        Map<String, Object> values = columnValues(record);
        List<String> columns = new ArrayList<>(values.keySet());
        String placeholders = String.join(", ", Collections.nCopies(columns.size(), "?"));
        String updates = columns.stream().filter(column -> !column.equals("id"))
                .map(column -> column + " = EXCLUDED." + column).collect(java.util.stream.Collectors.joining(", "));
        String sql = "INSERT INTO " + table + " (" + String.join(", ", columns) + ") VALUES (" + placeholders
                + ") ON CONFLICT (id) DO UPDATE SET " + updates;
        jdbcTemplate.update(connection -> statement(connection, sql, values.values()));
        return record;
    }

    public void delete(ContentRecord record) {
        jdbcTemplate.update("DELETE FROM " + tableName(record.getCollectionName()) + " WHERE id = ?", record.getId());
    }

    private PreparedStatement statement(Connection connection, String sql, Collection<Object> values) throws SQLException {
        PreparedStatement statement = connection.prepareStatement(sql);
        int index = 1;
        for (Object value : values) {
            statement.setObject(index++, value);
        }
        return statement;
    }

    private Map<String, Object> columnValues(ContentRecord record) {
        Map<String, Object> data;
        try {
            data = objectMapper.readValue(record.getData(), new TypeReference<>() {});
        } catch (JsonProcessingException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Stored item is invalid", e);
        }
        Map<String, Object> columns = new LinkedHashMap<>();
        columns.put("id", record.getId());
        columns.put("owner_id", record.getOwnerId());
        columns.put("title", text(data.get("title")));
        columns.put("created_at", date(data.get("createdAt")));
        columns.put("data", record.getData());
        switch (record.getCollectionName()) {
            case "feedback" -> {
                columns.put("category", text(data.get("category")));
                columns.put("description", text(data.get("description")));
                columns.put("rating", integer(data.get("rating")));
                columns.put("status", text(data.get("status")));
                columns.put("response", text(data.get("response")));
                columns.put("updated_at", date(data.get("updatedAt")));
            }
            case "issues" -> {
                columns.put("type", text(data.get("type")));
                columns.put("description", text(data.get("description")));
                columns.put("priority", text(data.get("priority")));
                columns.put("severity", text(data.get("severity")));
                columns.put("status", text(data.get("status")));
                columns.put("assignee", text(data.get("assignee")));
                columns.put("steps", text(data.get("steps")));
                columns.put("expected", text(data.get("expected")));
                columns.put("actual", text(data.get("actual")));
                columns.put("browser", text(data.get("browser")));
                columns.put("os", text(data.get("os")));
                columns.put("comments", json(data.get("comments")));
                columns.put("history", json(data.get("history")));
                columns.put("updated_at", date(data.get("updatedAt")));
            }
            case "features" -> {
                columns.put("description", text(data.get("description")));
                columns.put("category", text(data.get("category")));
                columns.put("status", text(data.get("status")));
                columns.put("votes", integer(data.get("votes")));
                columns.put("comments", json(data.get("comments")));
            }
            case "notifications" -> {
                columns.put("message", text(data.get("message")));
                columns.put("read", data.get("read") instanceof Boolean value && value);
                columns.put("type", text(data.get("type")));
            }
            default -> throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Collection not found");
        }
        return columns;
    }

    private String tableName(String collectionName) {
        if (!COLLECTIONS.contains(collectionName)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Collection not found");
        }
        return collectionName;
    }

    private Map<String, String> sortColumns(String collectionName) {
        Map<String, String> columns = new HashMap<>(Map.of(
                "id", "id", "title", "title", "createdAt", "created_at"));
        switch (collectionName) {
            case "feedback" -> {
                columns.put("updatedAt", "updated_at");
                columns.put("category", "category");
                columns.put("status", "status");
                columns.put("rating", "rating");
            }
            case "issues" -> {
                columns.put("updatedAt", "updated_at");
                columns.put("status", "status");
                columns.put("priority", "priority");
                columns.put("severity", "severity");
            }
            case "features" -> {
                columns.put("status", "status");
                columns.put("category", "category");
                columns.put("votes", "votes");
            }
            case "notifications" -> {
                columns.put("read", "read");
                columns.put("type", "type");
            }
            default -> throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Collection not found");
        }
        return columns;
    }

    private Map<String, String> filterColumns(String collectionName) {
        Map<String, String> columns = new HashMap<>();
        switch (collectionName) {
            case "feedback" -> {
                columns.put("status", "status");
                columns.put("category", "category");
            }
            case "issues" -> {
                columns.put("status", "status");
                columns.put("priority", "priority");
                columns.put("severity", "severity");
            }
            case "features" -> {
                columns.put("status", "status");
                columns.put("category", "category");
            }
            case "notifications" -> {
            }
            default -> throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Collection not found");
        }
        return columns;
    }

    private void addFilter(
            StringBuilder where, List<Object> parameters, Map<String, String> columns, String name, String value) {
        if (value == null || value.isBlank()) {
            return;
        }
        String column = columns.get(name);
        if (column == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Filter is not supported for this collection: " + name);
        }
        where.append(" AND LOWER(").append(column).append(") = ?");
        parameters.add(value.trim().toLowerCase(Locale.ROOT));
    }

    private String text(Object value) {
        return value instanceof String text ? text : null;
    }

    private Integer integer(Object value) {
        return value instanceof Number number ? number.intValue() : null;
    }

    private LocalDate date(Object value) {
        return value instanceof String text ? LocalDate.parse(text) : null;
    }

    private String json(Object value) {
        if (value == null) return null;
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid content value", e);
        }
    }

    public record ContentRecordsPage(List<ContentRecord> content, long totalElements) {
    }
}
