package com.cfit.audit;

import org.springframework.stereotype.Service;

@Service
public class AuditLogService {
    private final AuditLogRepository auditLogs;

    public AuditLogService(AuditLogRepository auditLogs) {
        this.auditLogs = auditLogs;
    }

    public void record(String actorId, String action, String resourceType, String resourceId, String details) {
        auditLogs.save(new AuditLog(actorId, action, resourceType, resourceId, details));
    }
}
