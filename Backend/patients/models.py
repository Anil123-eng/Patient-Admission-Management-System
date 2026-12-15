from django.db import models


class Patient(models.Model):

    GENDER_CHOICES = [
        ('Male', 'Male'),
        ('Female', 'Female'),
        ('Other', 'Other'),
    ]

    WARD_CHOICES = [
        ('General', 'General'),
        ('ICU', 'ICU'),
        ('Private', 'Private'),
        ('Emergency', 'Emergency'),
    ]

    DEPARTMENT_CHOICES = [
        ('Cardiology', 'Cardiology'),
        ('Neurology', 'Neurology'),
        ('Orthopedics', 'Orthopedics'),
        ('General Medicine', 'General Medicine'),
        ('Pediatrics', 'Pediatrics'),
    ]

    DOCTOR_CHOICES = [
        ('Dr. Ravi', 'Dr. Ravi'),
        ('Dr. Priya', 'Dr. Priya'),
        ('Dr. Kumar', 'Dr. Kumar'),
        ('Dr. Anjali', 'Dr. Anjali'),
    ]

    STATUS_CHOICES = [
        ('Admitted', 'Admitted'),
        ('Discharged', 'Discharged'),
    ]

    name = models.CharField(max_length=100)
    age = models.PositiveSmallIntegerField()
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES)
    ward = models.CharField(max_length=20, choices=WARD_CHOICES)
    department = models.CharField(
        max_length=50,
        choices=DEPARTMENT_CHOICES
    )
    doctor = models.CharField(max_length=50, choices=DOCTOR_CHOICES)
    admission_date = models.DateField()
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Admitted'
    )

    def __str__(self):
        return self.name