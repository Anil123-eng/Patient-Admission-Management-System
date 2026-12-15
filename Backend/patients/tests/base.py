from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase
from patients.models import Patient


class PatientTestBase(APITestCase):
    def setUp(self):
        self.today = timezone.localdate()
        self.list_url = '/api/patients/'
        self.patient = Patient.objects.create(
            name='Asha Rao',
            age=34,
            gender='Female',
            ward='General',
            department='General Medicine',
            doctor='Dr. Ravi',
            admission_date=self.today,
            status='Admitted',
        )
        self.detail_url = f'/api/patients/{self.patient.id}/'

    def payload(self, **overrides):
        data = {
            'name': 'Rahul Sharma',
            'age': 42,
            'gender': 'Male',
            'ward': 'ICU',
            'department': 'Cardiology',
            'doctor': 'Dr. Priya',
            'admission_date': self.today.isoformat(),
            'status': 'Admitted',
        }
        data.update(overrides)
        return data

    def assert_field_error(self, response, field, expected_message):
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn(field, response.data)
        messages = ' '.join(str(item) for item in response.data[field])
        self.assertIn(expected_message, messages)

