from .base import PatientTestBase


class PatientValidationTests(PatientTestBase):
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
