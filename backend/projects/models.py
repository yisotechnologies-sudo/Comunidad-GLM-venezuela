from django.db import models
from django.conf import settings


class Project(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pendiente"),
        ("approved", "Aprobado"),
        ("rejected", "Rechazado"),
    ]
    AI_MD_STATUS_CHOICES = [
        ("pending", "Pendiente"),
        ("valid", "Válido"),
        ("invalid", "Inválido"),
        ("error", "Error"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="projects",
    )
    slug = models.SlugField(max_length=160, unique=True)
    title = models.CharField(max_length=100)
    description = models.TextField(max_length=600)
    repo_url = models.URLField(max_length=500)
    ai_model = models.CharField(max_length=100)
    ai_md_content = models.TextField(blank=True, default="")
    ai_md_status = models.CharField(max_length=20, choices=AI_MD_STATUS_CHOICES, default="pending")
    ai_md_reason = models.TextField(blank=True, default="")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    version = models.IntegerField(default=1)
    rejection_reason = models.TextField(blank=True, default="")
    stars = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "projects"
        indexes = [
            models.Index(fields=["status", "-created_at"]),
            models.Index(fields=["ai_model"]),
            models.Index(fields=["user", "status"]),
        ]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(status__in=["pending", "approved", "rejected"]),
                name="project_status_valid",
            ),
            models.CheckConstraint(
                condition=models.Q(ai_md_status__in=["pending", "valid", "invalid", "error"]),
                name="project_ai_md_status_valid",
            ),
        ]

    def __str__(self):
        return self.title


class ModerationEvent(models.Model):
    ACTION_CHOICES = [
        ("approve", "Aprobar"),
        ("reject", "Rechazar"),
        ("revert", "Revertir"),
    ] 
    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name="moderation_events",
    )
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="moderation_actions",
    )
    version = models.IntegerField()
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    reason = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "moderation_events"
        indexes = [
            models.Index(fields=["project", "-created_at"]),
            models.Index(fields=["actor", "-created_at"]),
        ]
    
    def __str__(self):
        return f"{self.action} by {self.actor} on {self.project}"


class ProjectVote(models.Model):
    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name="votes",
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="project_votes",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "project_votes"
        constraints = [
            models.UniqueConstraint(
                fields=["project", "user"],
                name="uniq_project_vote_user",
            ),
        ]           
    
    def __str__(self):
        return f"Vote by {self.user} on {self.project}"