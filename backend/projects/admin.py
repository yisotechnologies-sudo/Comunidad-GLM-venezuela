from django.contrib import admin

from .models import Project

# Register your models here.

@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("title", "user", "status", "ai_md_status", "stars", "created_at")
    list_filter = ("status", "ai_md_status", "ai_model")
    search_fields = ("title", "user__username", "ai_model")
