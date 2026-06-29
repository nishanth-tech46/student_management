"""
Student Grade Management System
A menu-driven program to manage student grades using core Python concepts.
"""

# Global list to store student records
students = []


def display_menu():
    """
    Display the main menu options to the user.
    """
    print("\n" + "=" * 50)
    print("STUDENT GRADE MANAGEMENT SYSTEM")
    print("=" * 50)
    print("1. Add a new student")
    print("2. Enter marks for a student")
    print("3. Calculate average marks")
    print("4. Display student grade")
    print("5. View all student records")
    print("6. Exit")
    print("=" * 50)


def get_valid_integer(prompt, min_value=None, max_value=None):
    """
    Get a valid integer input from the user with validation.
    
    Args:
        prompt (str): The message to display to the user
        min_value (int): Minimum allowed value (optional)
        max_value (int): Maximum allowed value (optional)
    
    Returns:
        int: Validated integer input
    """
    while True:
        try:
            value = int(input(prompt))
            if min_value is not None and value < min_value:
                print(f"Error: Value must be at least {min_value}")
                continue
            if max_value is not None and value > max_value:
                print(f"Error: Value must be at most {max_value}")
                continue
            return value
        except ValueError:
            print("Error: Please enter a valid integer.")


def get_valid_float(prompt, min_value=None, max_value=None):
    """
    Get a valid float input from the user with validation.
    
    Args:
        prompt (str): The message to display to the user
        min_value (float): Minimum allowed value (optional)
        max_value (float): Maximum allowed value (optional)
    
    Returns:
        float: Validated float input
    """
    while True:
        try:
            value = float(input(prompt))
            if min_value is not None and value < min_value:
                print(f"Error: Value must be at least {min_value}")
                continue
            if max_value is not None and value > max_value:
                print(f"Error: Value must be at most {max_value}")
                continue
            return value
        except ValueError:
            print("Error: Please enter a valid number.")


def add_student():
    """
    Add a new student to the system.
    Creates a student record with name, roll number, and empty marks list.
    """
    print("\n--- Add New Student ---")
    
    # Get student name
    while True:
        name = input("Enter student name: ").strip()
        if name:
            break
        print("Error: Name cannot be empty.")
    
    # Get roll number
    roll_number = get_valid_integer("Enter roll number: ", min_value=1)
    
    # Check if roll number already exists
    for student in students:
        if student['roll_number'] == roll_number:
            print("Error: Student with this roll number already exists!")
            return
    
    # Create student record
    student = {
        'name': name,
        'roll_number': roll_number,
        'marks': []
    }
    
    students.append(student)
    print(f"Student '{name}' added successfully!")


def enter_marks():
    """
    Enter marks for a specific student.
    Allows entering multiple subject marks.
    """
    print("\n--- Enter Marks ---")
    
    if not students:
        print("Error: No students found. Please add a student first.")
        return
    
    # Display available students
    print("Available students:")
    for idx, student in enumerate(students, 1):
        print(f"{idx}. {student['name']} (Roll No: {student['roll_number']})")
    
    # Select student
    student_index = get_valid_integer(
        "Select student number: ", 
        min_value=1, 
        max_value=len(students)
    ) - 1
    
    student = students[student_index]
    
    # Get number of subjects
    num_subjects = get_valid_integer(
        "Enter number of subjects: ", 
        min_value=1, 
        max_value=10
    )
    
    # Clear existing marks
    student['marks'] = []
    
    # Enter marks for each subject
    for i in range(num_subjects):
        mark = get_valid_float(
            f"Enter marks for subject {i + 1} (0-100): ", 
            min_value=0, 
            max_value=100
        )
        student['marks'].append(mark)
    
    print(f"Marks entered successfully for {student['name']}!")


def calculate_average(student):
    """
    Calculate the average marks for a student.
    
    Args:
        student (dict): Student dictionary containing marks
    
    Returns:
        float: Average marks or 0 if no marks
    """
    if not student['marks']:
        return 0
    return sum(student['marks']) / len(student['marks'])


def determine_grade(average):
    """
    Determine the grade based on average marks.
    
    Args:
        average (float): Average marks
    
    Returns:
        str: Grade letter
    """
    if average >= 90:
        return "A+"
    elif average >= 80:
        return "A"
    elif average >= 70:
        return "B"
    elif average >= 60:
        return "C"
    elif average >= 50:
        return "D"
    else:
        return "Fail"


def display_grade():
    """
    Display the grade for a specific student.
    """
    print("\n--- Display Student Grade ---")
    
    if not students:
        print("Error: No students found. Please add a student first.")
        return
    
    # Display available students
    print("Available students:")
    for idx, student in enumerate(students, 1):
        print(f"{idx}. {student['name']} (Roll No: {student['roll_number']})")
    
    # Select student
    student_index = get_valid_integer(
        "Select student number: ", 
        min_value=1, 
        max_value=len(students)
    ) - 1
    
    student = students[student_index]
    
    if not student['marks']:
        print(f"Error: No marks entered for {student['name']}.")
        return
    
    # Calculate average and grade
    average = calculate_average(student)
    grade = determine_grade(average)
    
    # Display results
    print("\n" + "-" * 40)
    print(f"Student Name: {student['name']}")
    print(f"Roll Number: {student['roll_number']}")
    print(f"Marks: {', '.join(map(str, student['marks']))}")
    print(f"Average: {average:.2f}")
    print(f"Grade: {grade}")
    print("-" * 40)


def view_all_students():
    """
    Display all student records in a neat table format.
    """
    print("\n--- All Student Records ---")
    
    if not students:
        print("No students found.")
        return
    
    # Print table header
    print("\n" + "-" * 80)
    print(f"{'Roll No':<10}{'Name':<20}{'Marks':<30}{'Average':<10}{'Grade':<10}")
    print("-" * 80)
    
    # Print each student record
    for student in students:
        if student['marks']:
            marks_str = ', '.join(map(str, student['marks']))
            average = calculate_average(student)
            grade = determine_grade(average)
            print(f"{student['roll_number']:<10}{student['name']:<20}{marks_str:<30}{average:<10.2f}{grade:<10}")
        else:
            print(f"{student['roll_number']:<10}{student['name']:<20}{'No marks':<30}{'N/A':<10}{'N/A':<10}")
    
    print("-" * 80)
    print(f"Total Students: {len(students)}")
    print("-" * 80)


def calculate_all_averages():
    """
    Calculate and display average marks for all students.
    """
    print("\n--- Calculate Average Marks ---")
    
    if not students:
        print("Error: No students found. Please add a student first.")
        return
    
    print("\nAverage Marks for All Students:")
    print("-" * 50)
    
    for student in students:
        if student['marks']:
            average = calculate_average(student)
            print(f"{student['name']} (Roll No: {student['roll_number']}): {average:.2f}")
        else:
            print(f"{student['name']} (Roll No: {student['roll_number']}): No marks entered")
    
    print("-" * 50)


def main():
    """
    Main function to run the Student Grade Management System.
    Contains the main menu loop.
    """
    print("Welcome to Student Grade Management System!")
    
    while True:
        display_menu()
        
        # Get user choice
        choice = get_valid_integer("Enter your choice (1-6): ", min_value=1, max_value=6)
        
        # Execute corresponding function
        if choice == 1:
            add_student()
        elif choice == 2:
            enter_marks()
        elif choice == 3:
            calculate_all_averages()
        elif choice == 4:
            display_grade()
        elif choice == 5:
            view_all_students()
        elif choice == 6:
            print("\nThank you for using Student Grade Management System!")
            print("Exiting safely...")
            break
        
        # Pause before showing menu again
        input("\nPress Enter to continue...")


if __name__ == "__main__":
    main()
