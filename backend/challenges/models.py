from django.db import models
from django.conf import settings
# Create your models here.

class Challenge(models.Model):
    STATUS_CHOICES = [
        ("active", "Activo"),
        ("completed", "Concluido"),
    ]
    title = models.CharField(max_length=160)
    description = models.TextField(blank=True, default="")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")
    ends_at = models.DateTimeField(null=True, blank=True)
    winner_username = models.CharField(max_length=100, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "challenges"
        indexes = [
            models.Index(fields=["status", "-created_at"]),
            models.Index(fields=["status", "ends_at"]),
        ]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(status__in=["active", "completed"]),
                name="challenge_status_valid",
            ),
        ]
    
    def __str__(self):
        return self.title


class ChallengeSubmission(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="challenge_submissions",
    )
    challenge = models.ForeignKey(
        Challenge,
        on_delete=models.CASCADE,
        related_name="submissions",
    )
    project = models.ForeignKey(
        "projects.Project",
        on_delete=models.CASCADE,
        related_name="challenge_submissions",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "challenge_submissions"
        indexes = [
            models.Index(fields=["challenge", "-created_at"]),
            models.Index(fields=["user", "-created_at"]),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["challenge", "project"],
                name="uniq_challenge_submission",
            ),
        ]
    
    def __str__(self):
        return f"Submission by {self.user} for {self.challenge}"


class ChallengeVote(models.Model):
    challenge = models.ForeignKey(
        Challenge,
        on_delete=models.CASCADE,
        related_name="votes",
    )
    project = models.ForeignKey(
        "projects.Project",
        on_delete=models.CASCADE,
        related_name="challenge_votes",
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="challenge_votes",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "challenge_votes"
        constraints = [
            models.UniqueConstraint(
                fields=["challenge", "user"],
                name="uniq_challenge_voter",
            ),
        ]

    def __str__(self):
        return f"{self.user} voted on {self.project} in {self.challenge}"