const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { body } = require('express-validator');

const bookingValidationRules = [
  body('expertId').isMongoId().withMessage('Invalid Expert ID'),
  body('userEmail').isEmail().withMessage('Valid email is required'),
  body('userName').notEmpty().withMessage('Name is required'),
  body('userPhone').notEmpty().withMessage('Phone number is required'),
  body('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be in YYYY-MM-DD format'),
  body('timeSlot').notEmpty().withMessage('Time slot is required')
];

router.post('/', bookingValidationRules, bookingController.createBooking);
router.get('/', bookingController.getBookingsByEmail);
router.patch('/:id/status', bookingController.updateBookingStatus);

module.exports = router;
