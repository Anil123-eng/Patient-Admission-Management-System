from datetime import timedelta

from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Patient


class PatientApiTests(APITestCase):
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

    # CRUD and persistence through the API

    def test_list_patients(self):
        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['name'], 'Asha Rao')

    def test_create_patient(self):
        response = self.client.post(self.list_url, self.payload(), format='json')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['name'], 'Rahul Sharma')
        self.assertEqual(response.data['age'], 42)
        self.assertEqual(response.data['status'], 'Admitted')
        self.assertTrue(Patient.objects.filter(name='Rahul Sharma').exists())

    def test_create_patient_trims_name_and_defaults_status_to_admitted(self):
        data = self.payload(name='  Rahul Sharma  ')
        data.pop('status')

        response = self.client.post(self.list_url, data, format='json')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['name'], 'Rahul Sharma')
        self.assertEqual(response.data['status'], 'Admitted')

    def test_create_patient_with_discharged_status(self):
        response = self.client.post(
            self.list_url,
            self.payload(status='Discharged'),
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['status'], 'Discharged')

    def test_get_single_patient(self):
        response = self.client.get(self.detail_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['id'], self.patient.id)
        self.assertEqual(response.data['doctor'], 'Dr. Ravi')

    def test_update_patient(self):
        response = self.client.put(
            self.detail_url,
            self.payload(
                name='Rahul Verma',
                age=43,
                ward='Private',
                department='Neurology',
                doctor='Dr. Kumar',
            ),
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.patient.refresh_from_db()
        self.assertEqual(self.patient.name, 'Rahul Verma')
        self.assertEqual(self.patient.age, 43)
        self.assertEqual(self.patient.ward, 'Private')
        self.assertEqual(self.patient.department, 'Neurology')
        self.assertEqual(self.patient.doctor, 'Dr. Kumar')

    def test_mark_patient_discharged_with_patch(self):
        response = self.client.patch(
            self.detail_url,
            {'status': 'Discharged'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.patient.refresh_from_db()
        self.assertEqual(self.patient.status, 'Discharged')

    def test_delete_patient(self):
        response = self.client.delete(self.detail_url)

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Patient.objects.filter(id=self.patient.id).exists())

    # Required fields

    def test_required_fields_are_enforced(self):
        required_fields = {
            'name': 'Name is required.',
            'age': 'Age is required.',
            'gender': 'Gender is required.',
            'ward': 'Ward is required.',
            'department': 'Department is required.',
            'doctor': 'Doctor is required.',
            'admission_date': 'Admission date is required.',
        }

        for field, message in required_fields.items():
            with self.subTest(field=field):
                data = self.payload()
                data.pop(field)

                response = self.client.post(self.list_url, data, format='json')

                self.assert_field_error(response, field, message)

    # Name validation

    def test_blank_name_is_rejected(self):
        for name in ('', '   '):
            with self.subTest(name=name):
                response = self.client.post(
                    self.list_url,
                    self.payload(name=name),
                    format='json',
                )

                self.assert_field_error(response, 'name', 'Name is required.')

    def test_name_with_non_letters_is_rejected(self):
        for name in ('Rahul123', 'Rahul-Sharma', "Rahul O'Neil", 'Rahul@'):
            with self.subTest(name=name):
                response = self.client.post(
                    self.list_url,
                    self.payload(name=name),
                    format='json',
                )

                self.assert_field_error(
                    response,
                    'name',
                    'Name must contain letters only.',
                )

    def test_name_longer_than_100_characters_is_rejected(self):
        response = self.client.post(
            self.list_url,
            self.payload(name='A' * 101),
            format='json',
        )

        self.assert_field_error(
            response,
            'name',
            'Name must be at most 100 characters long.',
        )

    # Age validation

    def test_age_bounds_are_inclusive(self):
        for age in (0, 120):
            with self.subTest(age=age):
                response = self.client.post(
                    self.list_url,
                    self.payload(age=age),
                    format='json',
                )

                self.assertEqual(response.status_code, status.HTTP_201_CREATED)
                self.assertEqual(response.data['age'], age)

    def test_age_outside_range_is_rejected(self):
        for age in (-1, 121, 500):
            with self.subTest(age=age):
                response = self.client.post(
                    self.list_url,
                    self.payload(age=age),
                    format='json',
                )

                self.assert_field_error(
                    response,
                    'age',
                    'Age must be between 0 and 120.',
                )

    def test_non_integer_age_is_rejected(self):
        for age in ('abc', 12.5, ''):
            with self.subTest(age=age):
                response = self.client.post(
                    self.list_url,
                    self.payload(age=age),
                    format='json',
                )

                self.assert_field_error(
                    response,
                    'age',
                    'Age must be a whole number between 0 and 120.',
                )

    # Select field validation

    def test_invalid_select_values_are_rejected(self):
        cases = {
            'gender': ('Unknown', 'Select a valid gender from the list.'),
            'ward': ('Rooftop', 'Select a valid ward from the list.'),
            'department': ('Astrology', 'Select a valid department from the list.'),
            'doctor': ('Dr. Someone', 'Select a valid doctor from the list.'),
        }

        for field, (value, message) in cases.items():
            with self.subTest(field=field):
                response = self.client.post(
                    self.list_url,
                    self.payload(**{field: value}),
                    format='json',
                )

                self.assert_field_error(response, field, message)

    def test_empty_select_values_are_rejected(self):
        cases = {
            'gender': 'Select a valid gender from the list.',
            'ward': 'Select a valid ward from the list.',
            'department': 'Select a valid department from the list.',
            'doctor': 'Select a valid doctor from the list.',
        }

        for field, message in cases.items():
            with self.subTest(field=field):
                response = self.client.post(
                    self.list_url,
                    self.payload(**{field: ''}),
                    format='json',
                )

                self.assert_field_error(response, field, message)

    def test_invalid_status_is_rejected(self):
        response = self.client.patch(
            self.detail_url,
            {'status': 'Unknown'},
            format='json',
        )

        self.assert_field_error(
            response,
            'status',
            'Select a valid status: Admitted or Discharged.',
        )

    # Admission date validation

    def test_admission_date_today_and_past_are_allowed(self):
        for admission_date in (self.today, self.today - timedelta(days=30)):
            with self.subTest(admission_date=admission_date):
                response = self.client.post(
                    self.list_url,
                    self.payload(admission_date=admission_date.isoformat()),
                    format='json',
                )

                self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_future_admission_date_is_rejected(self):
        future_date = (self.today + timedelta(days=1)).isoformat()

        response = self.client.post(
            self.list_url,
            self.payload(admission_date=future_date),
            format='json',
        )

        self.assert_field_error(
            response,
            'admission_date',
            'Admission date cannot be in the future.',
        )

    def test_invalid_admission_date_format_is_rejected(self):
        response = self.client.post(
            self.list_url,
            self.payload(admission_date='not-a-date'),
            format='json',
        )

        self.assert_field_error(
            response,
            'admission_date',
            'Enter a valid admission date (YYYY-MM-DD).',
        )

    def test_update_with_invalid_data_does_not_change_patient(self):
        response = self.client.put(
            self.detail_url,
            self.payload(name='Asha 123', age=150),
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('name', response.data)
        self.assertIn('age', response.data)
        self.patient.refresh_from_db()
        self.assertEqual(self.patient.name, 'Asha Rao')
        self.assertEqual(self.patient.age, 34)

    def test_patch_with_future_admission_date_is_rejected(self):
        future_date = (self.today + timedelta(days=5)).isoformat()

        response = self.client.patch(
            self.detail_url,
            {'admission_date': future_date},
            format='json',
        )

        self.assert_field_error(
            response,
            'admission_date',
            'Admission date cannot be in the future.',
        )
        self.patient.refresh_from_db()
        self.assertEqual(self.patient.admission_date, self.today)
