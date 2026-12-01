import unittest
import assets


class BurnNotificationTests(unittest.TestCase):
    def transaction(self, sender, decoded_op_name='jetton_burn_notification'):
        return {'account': {'address': assets.MASTER_RAW}, 'success': True,
                'aborted': False, 'hash': 'a'*64, 'utime': 2000000000,
                'in_msg': {'op_code': assets.BURN_NOTIFICATION, 'bounced': False,
                           'destination': {'address': assets.MASTER_RAW},
                           'decoded_op_name': decoded_op_name,
                           'decoded_body': {'amount': '1000000000', 'sender': sender}}}

    def test_invalid_sender_is_explicitly_unverified(self):
        with self.assertRaises(assets.BurnNotificationDecodeMismatch):
            assets.confirmed_burn(self.transaction('invalid'))

    def test_other_decoder_is_not_claimed_as_a_burn(self):
        with self.assertRaises(assets.BurnNotificationDecodeMismatch):
            assets.confirmed_burn(self.transaction('0:'+'1'*64, 'other'))

    def test_valid_standard_notification(self):
        row = assets.confirmed_burn(self.transaction('0:'+'1'*64))
        self.assertEqual(row['tokenAmount'], '1')
        self.assertEqual(row['wallet'], '0:'+'1'*64)
