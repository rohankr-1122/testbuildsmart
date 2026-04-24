package com.buildsmart.projectmanager.service;

import com.buildsmart.projectmanager.dto.NotificationResponse;
import com.buildsmart.projectmanager.entity.*;
import com.buildsmart.projectmanager.exception.ResourceNotFoundException;
import com.buildsmart.projectmanager.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    // idGeneratorService removed as it is no longer used

    @Transactional(readOnly = true)
    public List<NotificationResponse> getAllNotifications() {
        return notificationRepository.findAll()
            .stream()
            .map(this::mapToResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getUserNotifications(String userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId)
            .stream()
            .map(this::mapToResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(String userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public NotificationResponse markAsRead(String notificationId) {
        Notification notification = notificationRepository.findByNotificationId(notificationId)
            .orElseThrow(() -> new ResourceNotFoundException("Notification", notificationId));

        notification.setIsRead(true);
        notification = notificationRepository.save(notification);
        return mapToResponse(notification);
    }

    @Transactional
    public int markAllAsRead(String userId) {
        return notificationRepository.markAllAsReadForUser(userId);
    }

    // notifyTaskAssignment removed: User entity is no longer present
    // notifyApprovalRequired removed: User entity is no longer present
    // notifyApprovalStatus removed: User entity is no longer present
    // notifyMilestoneUpdate removed: User entity is no longer present

    private NotificationResponse mapToResponse(Notification notification) {
        return NotificationResponse.builder()
            .notificationId(notification.getNotificationId())
            .projectId(notification.getProject().getProjectId())
            .type(notification.getType().name())
            .title(notification.getTitle())
            .message(notification.getMessage())
            .isRead(notification.getIsRead())
            .createdAt(notification.getCreatedAt())
            .relatedTaskId(notification.getRelatedTask() != null 
                ? notification.getRelatedTask().getTaskId() : null)
            .relatedApprovalId(notification.getRelatedApproval() != null 
                ? notification.getRelatedApproval().getApprovalId() : null)
            .relatedMilestoneId(notification.getRelatedMilestone() != null 
                ? notification.getRelatedMilestone().getMilestoneId() : null)
            .build();
    }
}
