from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from django.db.models import Avg, Max, Min, Count, Q
from .models import Student
from .forms import StudentForm, SearchForm


def home(request):
    students = Student.objects.all()
    total_students = students.count()
    
    passed_students = 0
    failed_students = 0
    highest_average = 0
    lowest_average = 0
    overall_average = 0
    
    if total_students > 0:
        passed_students = students.filter(status='Pass').count()
        failed_students = students.filter(status='Fail').count()
        highest_average = students.aggregate(max_avg=Max('average'))['max_avg']
        lowest_average = students.aggregate(min_avg=Min('average'))['min_avg']
        overall_average = students.aggregate(avg_avg=Avg('average'))['avg_avg']
    
    context = {
        'total_students': total_students,
        'passed_students': passed_students,
        'failed_students': failed_students,
        'highest_average': round(highest_average, 2) if highest_average else 0,
        'lowest_average': round(lowest_average, 2) if lowest_average else 0,
        'overall_average': round(overall_average, 2) if overall_average else 0,
    }
    return render(request, 'index.html', context)


def dashboard(request):
    students = Student.objects.all()
    total_students = students.count()
    
    if total_students > 0:
        passed_students = students.filter(status='Pass').count()
        failed_students = students.filter(status='Fail').count()
        highest_average = students.aggregate(max_avg=Max('average'))['max_avg']
        lowest_average = students.aggregate(min_avg=Min('average'))['min_avg']
        overall_average = students.aggregate(avg_avg=Avg('average'))['avg_avg']
    else:
        passed_students = 0
        failed_students = 0
        highest_average = 0
        lowest_average = 0
        overall_average = 0
    
    context = {
        'total_students': total_students,
        'passed_students': passed_students,
        'failed_students': failed_students,
        'highest_average': round(highest_average, 2) if highest_average else 0,
        'lowest_average': round(lowest_average, 2) if lowest_average else 0,
        'overall_average': round(overall_average, 2) if overall_average else 0,
    }
    return render(request, 'dashboard.html', context)


def student_list(request):
    search_form = SearchForm(request.GET or None)
    students = Student.objects.all()
    
    if search_form.is_valid() and search_form.cleaned_data.get('search'):
        search_query = search_form.cleaned_data['search']
        students = students.filter(
            Q(name__icontains=search_query) |
            Q(roll_number__icontains=search_query) |
            Q(department__icontains=search_query)
        )
    
    context = {
        'students': students,
        'search_form': search_form,
    }
    return render(request, 'student_list.html', context)


def add_student(request):
    if request.method == 'POST':
        form = StudentForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, 'Student added successfully!')
            return redirect('student_list')
    else:
        form = StudentForm()
    
    return render(request, 'add_student.html', {'form': form})


def edit_student(request, pk):
    student = get_object_or_404(Student, pk=pk)
    
    if request.method == 'POST':
        form = StudentForm(request.POST, instance=student)
        if form.is_valid():
            form.save()
            messages.success(request, 'Student updated successfully!')
            return redirect('student_list')
    else:
        form = StudentForm(instance=student)
    
    return render(request, 'edit_student.html', {'form': form, 'student': student})


def student_detail(request, pk):
    student = get_object_or_404(Student, pk=pk)
    return render(request, 'student_detail.html', {'student': student})


def delete_student(request, pk):
    student = get_object_or_404(Student, pk=pk)
    
    if request.method == 'POST':
        student.delete()
        messages.success(request, 'Student deleted successfully!')
        return redirect('student_list')
    
    return render(request, 'delete_confirm.html', {'student': student})


def about(request):
    return render(request, 'about.html')


def contact(request):
    return render(request, 'contact.html')
