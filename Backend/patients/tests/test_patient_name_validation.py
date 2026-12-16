from .base import PatientTestBase


class PatientValidationTests(PatientTestBase):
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
