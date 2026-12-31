from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ("username", "email", "github_id", "is_featured_builder", "is_staff")
    list_filter = ("is_featured_builder", "is_staff", "is_superuser")
    search_fields = ("username", "email", "github_id")
    fieldsets = UserAdmin.fieldsets + (
        ("GitHub", {"fields": ("github_id", "avatar_url", "is_featured_builder")}),
    )
