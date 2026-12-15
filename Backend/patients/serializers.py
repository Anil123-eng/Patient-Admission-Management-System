import re

from django.utils import timezone
from rest_framework import serializers
from .models import Patient


NAME_PATTERN = re.compile(r'^[A-Za-z ]+$')


class PatientSerializer(serializers.ModelSerializer):
    name = serializers.CharField(
        max_length=100,
        error_messages={
            'required': 'Name is required.',
            'blank': 'Name is required.',
            'null': 'Name is required.',
            'max_length': 'Name must be at most 100 characters long.',
        },
    )
    age = serializers.IntegerField(
        min_value=0,
        max_value=120,
        error_messages={
            'required': 'Age is required.',
            'null': 'Age is required.',
            'invalid': 'Age must be a whole number between 0 and 120.',
            'min_value': 'Age must be between 0 and 120.',
            'max_value': 'Age must be between 0 and 120.',
        },
    )
    gender = serializers.ChoiceField(
        choices=Patient.GENDER_CHOICES,
        error_messages={
            'required': 'Gender is required.',
            'null': 'Gender is required.',
            'invalid_choice': 'Select a valid gender from the list.',
        },
    )
    ward = serializers.ChoiceField(
        choices=Patient.WARD_CHOICES,
        error_messages={
            'required': 'Ward is required.',
            'null': 'Ward is required.',
            'invalid_choice': 'Select a valid ward from the list.',
        },
    )
    department = serializers.ChoiceField(
        choices=Patient.DEPARTMENT_CHOICES,
        error_messages={
            'required': 'Department is required.',
            'null': 'Department is required.',
            'invalid_choice': 'Select a valid department from the list.',
        },
    )
    doctor = serializers.ChoiceField(
        choices=Patient.DOCTOR_CHOICES,
        error_messages={
            'required': 'Doctor is required.',
            'null': 'Doctor is required.',
            'invalid_choice': 'Select a valid doctor from the list.',
        },
    )
    admission_date = serializers.DateField(
        error_messages={
            'required': 'Admission date is required.',
            'null': 'Admission date is required.',
            'invalid': 'Enter a valid admission date (YYYY-MM-DD).',
        },
    )
    status = serializers.ChoiceField(
        choices=Patient.STATUS_CHOICES,
        required=False,
        error_messages={
            'invalid_choice': 'Select a valid status: Admitted or Discharged.',
        },
    )

    class Meta:
        model = Patient
        fields = '__all__'

    def validate_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError('Name is required.')

        if not NAME_PATTERN.fullmatch(value):
            raise serializers.ValidationError(
                'Name must contain letters only.'
            )

        return value

    def validate_admission_date(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError(
                'Admission date cannot be in the future.'
            )

        return value
