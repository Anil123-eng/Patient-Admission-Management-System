from rest_framework import status
from patients.models import Patient
from .base import PatientTestBase


class PatientApiTests(PatientTestBase):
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

