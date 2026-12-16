from rest_framework import status
from .base import PatientTestBase


class PatientValidationTests(PatientTestBase):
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
