from django.contrib.auth.models import AbstractUser
from django.db import models

# Create your models here.

class User(AbstractUser):
    github_id = models.BigIntegerField(unique=True, blank=True, null=True)
    avatar_url = models.URLField(max_length=500, blank=True)
    is_featured_builder = models.BooleanField(default=False)

    class Meta:
        db_table = "users"

