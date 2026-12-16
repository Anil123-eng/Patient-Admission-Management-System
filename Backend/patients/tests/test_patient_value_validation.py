from rest_framework import status
from .base import PatientTestBase


class PatientValidationTests(PatientTestBase):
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
