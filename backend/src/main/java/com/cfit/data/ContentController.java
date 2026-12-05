package com.cfit.data;

import com.cfit.audit.AuditLogService;
import com.cfit.auth.AuthService;
import com.cfit.auth.UserAccount;
import com.cfit.auth.UserAccountRepository;
import com.cfit.api.PageResponse;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api")
public class ContentController {
    private static final Set<String> COLLECTIONS = Set.of("feedback", "issues", "features", "notifications");
    private final ContentRecordRepository records;
    private final FeatureVoteRepository votes;
    private final UserAccountRepository users;
    private final AuthService authService;
    private final AuditLogService auditLogs;
    private final ObjectMapper objectMapper;

    public ContentController(ContentRecordRepository records, FeatureVoteRepository votes,
                             UserAccountRepository users, AuthService authService,
                             AuditLogService auditLogs, ObjectMapper objectMapper) {
        this.records = records;
        this.votes = votes;
        this.users = users;
        this.authService = authService;
        this.auditLogs = auditLogs;
        this.objectMapper = objectMapper;
    }

    @GetMapping("/{collection:feedback|issues|features|notifications}")
    public ResponseEntity<?> list(
            @PathVariable String collection,
            java.security.Principal principal,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size,
            @RequestParam(defaultValue = "createdAt") String sort,
            @RequestParam(defaultValue = "desc") String direction,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String severity,
            @RequestParam(required = false) String search) {
        UserAccount current = currentUser(principal);
        validateCollection(collection);
        int pageNumber = page == null ? 0 : page;
        int pageSize = size == null ? 100 : size;
        if (pageNumber < 0 || pageSize < 1 || pageSize > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Page must be non-negative and size must be between 1 and 100");
        }
        String ownerFilter = collection.equals("notifications")
                || (!isAdministrator(current) && !collection.equals("features")) ? current.getId() : null;
        ContentRecordRepository.ContentRecordsPage recordsPage = records.findPage(
                collection, ownerFilter, pageNumber, pageSize, sort, direction, status, category, priority, severity, search);
        List<Map<String, Object>> result = recordsPage.content().stream().map(this::read)
                .map(value -> publicValue(value, current.getId())).toList();
        PageResponse<Map<String, Object>> body = new PageResponse<>(
                result, pageNumber, pageSize, recordsPage.totalElements(),
                (int) Math.ceil((double) recordsPage.totalElements() / pageSize),
                sort + "," + direction.toLowerCase(Locale.ROOT));
        if (page != null || size != null) {
            return ResponseEntity.ok(body);
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{collection:feedback|issues|features|notifications}/{id}")
    public Map<String, Object> get(@PathVariable String collection, @PathVariable String id,
                                   java.security.Principal principal) {
        validateCollection(collection);
        UserAccount current = currentUser(principal);
        ContentRecord record = records.findByIdAndCollectionName(id, collection)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found"));
        Map<String, Object> value = read(record);
        if (!canView(current, collection, record.getOwnerId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found");
        }
        return publicValue(value, current.getId());
    }

    @PostMapping("/{collection:feedback|issues|features|notifications}")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Transactional
    public Map<String, Object> create(@PathVariable String collection,
                                      @RequestBody Map<String, Object> input,
                                      java.security.Principal principal) {
        validateCollection(collection);
        if (collection.equals("notifications")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Notifications are created by the system");
        }
        UserAccount current = currentUser(principal);
        Set<String> allowedFields = switch (collection) {
            case "feedback" -> Set.of("title", "category", "description", "rating");
            case "issues" -> Set.of("title", "type", "description", "priority", "severity", "steps",
                    "expected", "actual", "browser", "os");
            case "features" -> Set.of("title", "description", "category");
            default -> Set.of();
        };
        rejectUnsupportedFields(input, allowedFields);
        Map<String, Object> value = new LinkedHashMap<>(input);
        String id = createId(collection);
        value.put("id", id);
        value.put("customerId", current.getId());
        value.put("customerName", current.getName());
        String date = LocalDate.now().toString();
        value.put("createdAt", date);
        switch (collection) {
            case "feedback" -> value.put("status", "Submitted");
            case "issues" -> {
                value.put("status", "Open");
                value.put("updatedAt", date);
                value.put("comments", List.of());
                value.put("history", List.of(Map.of("status", "Open", "date", date)));
            }
            case "features" -> {
                value.put("status", "Under Review");
                value.put("votes", 1);
                value.put("voted", true);
                value.put("comments", List.of());
            }
        }
        validateContent(collection, value);
        ContentRecord saved = writeNew(id, collection, current.getId(), value);
        if (collection.equals("features")) {
            votes.save(new FeatureVote(id, current.getId()));
        }
        return publicValue(read(saved), current.getId());
    }

    @PatchMapping("/{collection:feedback|issues|features|notifications}/{id}")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    @Transactional
    public Map<String, Object> update(@PathVariable String collection, @PathVariable String id,
                                      @RequestBody Map<String, Object> patch, java.security.Principal principal) {
        validateCollection(collection);
        if (collection.equals("notifications")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Notifications can only be updated through the read endpoints");
        }
        ContentRecord record = records.findByIdAndCollectionName(id, collection)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found"));
        Map<String, Object> value = read(record);
        Object previousStatus = value.get("status");
        Object previousResponse = value.get("response");
        Set<String> allowedFields = Set.of("title", "description", "category", "rating", "status", "response",
                "priority", "severity", "assignee", "steps", "expected", "actual", "browser", "os", "comments");
        rejectUnsupportedFields(patch, allowedFields);
        patch.forEach(value::put);
        boolean statusChanged = !Objects.equals(previousStatus, value.get("status"));
        boolean responseChanged = !Objects.equals(previousResponse, value.get("response"));
        if (collection.equals("issues") && statusChanged) {
            value.put("updatedAt", LocalDate.now().toString());
            List<Map<String, Object>> history = history(value.get("history"));
            history.add(Map.of("status", value.get("status"), "date", LocalDate.now().toString()));
            value.put("history", history);
        }
        validateContent(collection, value);
        write(record, value);
        UserAccount actor = currentUser(principal);
        auditLogs.record(actor.getId(), "CONTENT_UPDATED", collection, id, String.join(",", patch.keySet()));
        if (statusChanged || responseChanged) {
            String message = collection.equals("issues") && statusChanged
                    ? id + " is now " + value.get("status") + "."
                    : responseChanged && value.get("response") instanceof String response && !response.isBlank()
                    ? "An administrator responded to " + id + "."
                    : statusChanged
                    ? "The status of " + id + " is now " + value.get("status") + "."
                    : "An administrator updated " + id + ".";
            String notificationType = collection.equals("issues") ? "issue"
                    : collection.equals("features") ? "feature" : "feedback";
            createNotification(record.getOwnerId(), id + " updated", message, notificationType);
        }
        return publicValue(value, actor.getId());
    }

    @DeleteMapping("/{collection:feedback|issues|features|notifications}/{id}")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    @Transactional
    public ResponseEntity<Void> delete(@PathVariable String collection, @PathVariable String id,
                                       java.security.Principal principal) {
        validateCollection(collection);
        if (collection.equals("notifications")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Notifications cannot be deleted through this endpoint");
        }
        ContentRecord record = records.findByIdAndCollectionName(id, collection)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found"));
        UserAccount actor = currentUser(principal);
        auditLogs.record(actor.getId(), "CONTENT_DELETED", collection, id, "");
        records.delete(record);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/features/{id}/vote")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Transactional
    public Map<String, Object> toggleVote(@PathVariable String id, java.security.Principal principal) {
        UserAccount current = currentUser(principal);
        ContentRecord record = records.findByIdAndCollectionName(id, "features")
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Feature request not found"));
        boolean voted = votes.existsByFeatureIdAndUserId(id, current.getId());
        if (voted) {
            votes.deleteByFeatureIdAndUserId(id, current.getId());
        } else {
            votes.save(new FeatureVote(id, current.getId()));
        }
        Map<String, Object> value = read(record);
        value.put("votes", votes.countByFeatureId(id));
        write(record, value);
        return publicValue(value, current.getId());
    }

    @PostMapping("/notifications/{id}/read")
    @Transactional
    public Map<String, Object> markNotificationRead(@PathVariable String id, java.security.Principal principal) {
        UserAccount current = currentUser(principal);
        ContentRecord record = records.findByIdAndCollectionName(id, "notifications")
                .filter(item -> current.getId().equals(item.getOwnerId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));
        Map<String, Object> value = read(record);
        value.put("read", true);
        write(record, value);
        return publicValue(value, current.getId());
    }

    @PostMapping("/notifications/read-all")
    @Transactional
    public ResponseEntity<Void> markAllNotificationsRead(java.security.Principal principal) {
        UserAccount current = currentUser(principal);
        records.findByCollectionNameOrderByIdDesc("notifications").stream()
                .filter(record -> current.getId().equals(record.getOwnerId()))
                .forEach(record -> {
                    Map<String, Object> value = read(record);
                    value.put("read", true);
                    write(record, value);
                });
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/users/me")
    public Map<String, Object> currentProfile(java.security.Principal principal) {
        return authService.publicUser(currentUser(principal));
    }

    @PatchMapping("/users/me")
    @Transactional
    public Map<String, Object> updateCurrentProfile(
            @RequestBody Map<String, String> patch, java.security.Principal principal) {
        rejectUnsupportedFields(patch, Set.of("name"));
        String name = patch.get("name");
        if (name == null || name.trim().length() < 2 || name.trim().length() > 120) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name must be between 2 and 120 characters");
        }
        UserAccount current = currentUser(principal);
        current.setName(name.trim());
        UserAccount updated = users.save(current);
        auditLogs.record(current.getId(), "PROFILE_UPDATED", "user", current.getId(), "name");
        return authService.publicUser(updated);
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    public ResponseEntity<?> users(
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size,
            @RequestParam(defaultValue = "registeredAt") String sort,
            @RequestParam(defaultValue = "desc") String direction,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search) {
        Set<String> userSortFields = Set.of("id", "name", "email", "role", "status", "registeredAt");
        int pageNumber = page == null ? 0 : page;
        int pageSize = size == null ? 100 : size;
        if (pageNumber < 0 || pageSize < 1 || pageSize > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Page must be non-negative and size must be between 1 and 100");
        }
        if (!userSortFields.contains(sort) || !Set.of("asc", "desc").contains(direction.toLowerCase(Locale.ROOT))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported sort field or direction");
        }
        List<Map<String, Object>> filtered = users.findAll().stream().map(authService::publicUser)
                .filter(value -> matches(value, "status", status))
                .filter(value -> search == null || search.isBlank() || containsSearch(value, search))
                .sorted(comparator(sort, direction))
                .toList();
        int start = Math.min(pageNumber * pageSize, filtered.size());
        int end = Math.min(start + pageSize, filtered.size());
        List<Map<String, Object>> content = filtered.subList(start, end);
        if (page != null || size != null) {
            return ResponseEntity.ok(new PageResponse<>(content, pageNumber, pageSize, filtered.size(),
                    (int) Math.ceil((double) filtered.size() / pageSize),
                    sort + "," + direction.toLowerCase(Locale.ROOT)));
        }
        return ResponseEntity.ok(content);
    }

    @GetMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    public Map<String, Object> getUser(@PathVariable String id) {
        return users.findById(id).map(authService::publicUser)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    @PatchMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    @Transactional
    public Map<String, Object> updateUser(@PathVariable String id, @RequestBody Map<String, String> patch,
                                          java.security.Principal principal) {
        rejectUnsupportedFields(patch, Set.of("status"));
        UserAccount user = users.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (!"customer".equals(user.getRole())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only customer accounts can be managed here");
        }
        String status = patch.get("status");
        if (!Set.of("Active", "Inactive").contains(status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status must be Active or Inactive");
        }
        user.setStatus(status);
        UserAccount updated = users.save(user);
        auditLogs.record(currentUser(principal).getId(), "USER_STATUS_UPDATED", "user", id, status);
        return authService.publicUser(updated);
    }

    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    @Transactional
    public ResponseEntity<Void> deleteUser(@PathVariable String id, java.security.Principal principal) {
        UserAccount user = users.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (!"customer".equals(user.getRole())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only customer accounts can be deleted here");
        }
        auditLogs.record(currentUser(principal).getId(), "USER_DELETED", "user", id, "");
        users.delete(user);
        return ResponseEntity.noContent().build();
    }

    private UserAccount currentUser(java.security.Principal principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return users.findById(principal.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session is no longer valid"));
    }

    private boolean canView(UserAccount current, String collection, String ownerId) {
        if (collection.equals("notifications")) {
            return current.getId().equals(ownerId);
        }
        return isAdministrator(current) || collection.equals("features")
                || current.getId().equals(ownerId);
    }

    private boolean isAdministrator(UserAccount user) {
        return "administrator".equals(user.getRole());
    }

    private void validateCollection(String collection) {
        if (!COLLECTIONS.contains(collection)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Collection not found");
        }
    }

    private String createId(String collection) {
        String prefix = switch (collection) {
            case "feedback" -> "FB-";
            case "issues" -> "ISS-";
            case "features" -> "FR-";
            default -> "N-";
        };
        return prefix + UUID.randomUUID();
    }

    private void rejectUnsupportedFields(Map<String, ?> values, Set<String> allowedFields) {
        if (values == null || values.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Request body must not be empty");
        }
        for (String key : values.keySet()) {
            if (!allowedFields.contains(key)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported field: " + key);
            }
        }
    }

    private Map<String, Object> read(ContentRecord record) {
        try {
            return objectMapper.readValue(record.getData(), new TypeReference<>() {});
        } catch (JsonProcessingException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Stored item is invalid", e);
        }
    }

    private ContentRecord writeNew(String id, String collection, String ownerId, Map<String, Object> value) {
        try {
            return records.save(new ContentRecord(id, collection, ownerId, objectMapper.writeValueAsString(value)));
        } catch (JsonProcessingException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not save this item", e);
        }
    }

    private void write(ContentRecord record, Map<String, Object> value) {
        try {
            record.setData(objectMapper.writeValueAsString(value));
            records.save(record);
        } catch (JsonProcessingException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not save this item", e);
        }
    }

    private void createNotification(String userId, String title, String message, String type) {
        String id = createId("notifications");
        Map<String, Object> value = Map.of(
                "id", id,
                "userId", userId,
                "title", title,
                "message", message,
                "read", false,
                "createdAt", LocalDate.now().toString(),
                "type", type);
        writeNew(id, "notifications", userId, value);
    }

    private Map<String, Object> publicValue(Map<String, Object> value, String viewerId) {
        Map<String, Object> result = new LinkedHashMap<>(value);
        if (result.containsKey("votes")) {
            String id = Objects.toString(result.get("id"), "");
            result.put("votes", votes.countByFeatureId(id));
            result.put("voted", votes.existsByFeatureIdAndUserId(id, viewerId));
        }
        return result;
    }

    private boolean matches(Map<String, Object> value, String key, String expected) {
        return expected == null || expected.isBlank()
                || expected.equalsIgnoreCase(Objects.toString(value.get(key), ""));
    }

    private boolean containsSearch(Map<String, Object> value, String search) {
        String query = search.trim().toLowerCase(Locale.ROOT);
        return List.of("id", "title", "description", "category", "customerName", "name", "email")
                .stream().map(value::get).filter(Objects::nonNull)
                .map(item -> item.toString().toLowerCase(Locale.ROOT)).anyMatch(item -> item.contains(query));
    }

    private Comparator<Map<String, Object>> comparator(String key, String direction) {
        Comparator<Map<String, Object>> comparator = (left, right) -> {
            Object first = left.get(key);
            Object second = right.get(key);
            if (first == null || second == null) {
                return first == second ? 0 : first == null ? 1 : -1;
            }
            if (first instanceof Number a && second instanceof Number b) {
                return Double.compare(a.doubleValue(), b.doubleValue());
            }
            return first.toString().compareToIgnoreCase(second.toString());
        };
        if (direction.equalsIgnoreCase("desc")) {
            comparator = comparator.reversed();
        }
        return comparator.thenComparing(value -> Objects.toString(value.get("id"), ""));
    }

    private List<Map<String, Object>> history(Object raw) {
        if (raw == null) {
            return new ArrayList<>();
        }
        if (!(raw instanceof List<?> entries)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Issue history is invalid");
        }
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object entry : entries) {
            if (!(entry instanceof Map<?, ?> map)
                    || !(map.get("status") instanceof String)
                    || !(map.get("date") instanceof String)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Issue history is invalid");
            }
            Map<String, Object> historyEntry = new LinkedHashMap<>();
            historyEntry.put("status", map.get("status"));
            historyEntry.put("date", map.get("date"));
            result.add(historyEntry);
        }
        return result;
    }

    private void validateContent(String collection, Map<String, Object> value) {
        requireText(value, "title", collection.equals("notifications") ? 1 : 5, 200);
        if (collection.equals("feedback")) {
            requireText(value, "category", 1, 80);
            requireText(value, "description", 20, 2000);
            if (!(value.get("rating") instanceof Number rating) || rating.doubleValue() != rating.intValue()
                    || rating.intValue() < 1 || rating.intValue() > 5) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rating must be between 1 and 5");
            }
            requireChoice(value, "status", Set.of("Submitted", "Under Review", "In Progress", "Resolved", "Rejected"));
            if (value.get("response") != null) requireText(value, "response", 0, 2000);
        } else if (collection.equals("issues")) {
            requireText(value, "description", 10, 5000);
            requireChoice(value, "type", Set.of("Bug", "Feature Request"));
            requireChoice(value, "priority", Set.of("Low", "Medium", "High", "Urgent"));
            requireChoice(value, "severity", Set.of("Low", "Medium", "High", "Critical"));
            requireChoice(value, "status", Set.of("Open", "In Progress", "Under Review", "Resolved", "Closed"));
            if ("Bug".equals(value.get("type"))) requireText(value, "steps", 10, 5000);
            history(value.get("history"));
        } else if (collection.equals("features")) {
            requireText(value, "description", 10, 5000);
            requireText(value, "category", 1, 80);
            requireChoice(value, "status", Set.of("Under Review", "Planned", "In Progress", "Completed", "Rejected"));
        }
    }

    private void requireText(Map<String, Object> value, String key, int minimum, int maximum) {
        Object field = value.get(key);
        if (!(field instanceof String text) || text.trim().length() < minimum || text.length() > maximum) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, key + " is invalid");
        }
    }

    private void requireChoice(Map<String, Object> value, String key, Set<String> choices) {
        if (!(value.get(key) instanceof String choice) || !choices.contains(choice)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, key + " is invalid");
        }
    }
}
