from django.contrib import admin
from .models import Student


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ['roll_number', 'name', 'department', 'average', 'grade', 'status', 'created_at']
    list_filter = ['department', 'grade', 'status', 'created_at']
    search_fields = ['name', 'roll_number']
    readonly_fields = ['total', 'average', 'grade', 'status', 'created_at']
    ordering = ['-created_at']
