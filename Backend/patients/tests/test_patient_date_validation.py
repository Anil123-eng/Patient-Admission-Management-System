from datetime import timedelta
from rest_framework import status
from .base import PatientTestBase


class PatientValidationTests(PatientTestBase):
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
