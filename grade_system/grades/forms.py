from django import forms
from .models import Student


class StudentForm(forms.ModelForm):
    class Meta:
        model = Student
        fields = ['name', 'roll_number', 'department', 'subject1', 'subject2', 'subject3', 'subject4', 'subject5']
        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Enter student name'}),
            'roll_number': forms.NumberInput(attrs={'class': 'form-control', 'placeholder': 'Enter roll number'}),
            'department': forms.Select(attrs={'class': 'form-control'}),
            'subject1': forms.NumberInput(attrs={'class': 'form-control', 'placeholder': '0-100', 'min': '0', 'max': '100'}),
            'subject2': forms.NumberInput(attrs={'class': 'form-control', 'placeholder': '0-100', 'min': '0', 'max': '100'}),
            'subject3': forms.NumberInput(attrs={'class': 'form-control', 'placeholder': '0-100', 'min': '0', 'max': '100'}),
            'subject4': forms.NumberInput(attrs={'class': 'form-control', 'placeholder': '0-100', 'min': '0', 'max': '100'}),
            'subject5': forms.NumberInput(attrs={'class': 'form-control', 'placeholder': '0-100', 'min': '0', 'max': '100'}),
        }

    def clean_roll_number(self):
        roll_number = self.cleaned_data.get('roll_number')
        if self.instance.pk:
            if Student.objects.filter(roll_number=roll_number).exclude(pk=self.instance.pk).exists():
                raise forms.ValidationError('A student with this roll number already exists.')
        else:
            if Student.objects.filter(roll_number=roll_number).exists():
                raise forms.ValidationError('A student with this roll number already exists.')
        return roll_number

    def clean_subject1(self):
        return self.validate_mark(self.cleaned_data.get('subject1'))

    def clean_subject2(self):
        return self.validate_mark(self.cleaned_data.get('subject2'))

    def clean_subject3(self):
        return self.validate_mark(self.cleaned_data.get('subject3'))

    def clean_subject4(self):
        return self.validate_mark(self.cleaned_data.get('subject4'))

    def clean_subject5(self):
        return self.validate_mark(self.cleaned_data.get('subject5'))

    def validate_mark(self, mark):
        if mark is not None:
            if mark < 0 or mark > 100:
                raise forms.ValidationError('Marks must be between 0 and 100.')
        return mark or 0


class SearchForm(forms.Form):
    search = forms.CharField(
        required=False,
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Search by name, roll number, or department'})
    )
