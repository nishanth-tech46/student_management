from django.db import models


class Student(models.Model):
    DEPARTMENT_CHOICES = [
        ('Computer Science', 'Computer Science'),
        ('Mathematics', 'Mathematics'),
        ('Physics', 'Physics'),
        ('Chemistry', 'Chemistry'),
        ('Biology', 'Biology'),
        ('English', 'English'),
        ('History', 'History'),
        ('Economics', 'Economics'),
    ]

    name = models.CharField(max_length=100)
    roll_number = models.IntegerField(unique=True)
    department = models.CharField(max_length=50, choices=DEPARTMENT_CHOICES)
    subject1 = models.IntegerField(default=0)
    subject2 = models.IntegerField(default=0)
    subject3 = models.IntegerField(default=0)
    subject4 = models.IntegerField(default=0)
    subject5 = models.IntegerField(default=0)
    total = models.IntegerField(default=0, editable=False)
    average = models.FloatField(default=0.0, editable=False)
    grade = models.CharField(max_length=2, default='Fail', editable=False)
    status = models.CharField(max_length=10, default='Fail', editable=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} ({self.roll_number})"

    def save(self, *args, **kwargs):
        self.calculate_total()
        self.calculate_average()
        self.calculate_grade()
        self.calculate_status()
        super().save(*args, **kwargs)

    def calculate_total(self):
        self.total = self.subject1 + self.subject2 + self.subject3 + self.subject4 + self.subject5

    def calculate_average(self):
        subjects = [self.subject1, self.subject2, self.subject3, self.subject4, self.subject5]
        valid_subjects = [s for s in subjects if s > 0]
        if valid_subjects:
            self.average = sum(valid_subjects) / len(valid_subjects)
        else:
            self.average = 0.0

    def calculate_grade(self):
        avg = self.average
        if avg >= 90:
            self.grade = 'A+'
        elif avg >= 80:
            self.grade = 'A'
        elif avg >= 70:
            self.grade = 'B'
        elif avg >= 60:
            self.grade = 'C'
        elif avg >= 50:
            self.grade = 'D'
        else:
            self.grade = 'Fail'

    def calculate_status(self):
        self.status = 'Pass' if self.grade != 'Fail' else 'Fail'
