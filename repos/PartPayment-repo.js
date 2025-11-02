const PartPayment = require('../models/PartPayment');
const HotelBooking = require('../models/HotelBooking');
const { Op } = require('sequelize');

class PartPaymentRepository {
  async create(data) {
    const partPayment = await PartPayment.create(data);
    return partPayment;
  }

  async findAll() {
    const partPayments = await PartPayment.findAll({
      where: { payment_status: 'partial' },
      order: [['created_at', 'DESC']]
    });
    return partPayments;
  }

  async findById(id) {
    const partPayment = await PartPayment.findOne({
      where: { _id: id }
    });
    return partPayment;
  }

  async findByReferenceId(referenceId) {
    const partPayment = await PartPayment.findOne({
      where: { reference_id: referenceId }
    });
    return partPayment;
  }

  async findByBookingId(bookingId) {
    const partPayment = await PartPayment.findOne({
      where: { booking_id: bookingId }
    });
    return partPayment;
  }

  async update(id, data) {
    const partPayment = await this.findById(id);
    if (!partPayment) {
      throw new Error('Part payment not found');
    }
    const updated = await partPayment.update(data);
    return updated;
  }

  async completePayment(id, remainingAmount) {
    const partPayment = await this.findById(id);
    if (!partPayment) {
      throw new Error('Part payment not found');
    }

    const newAmountPaid = parseFloat(partPayment.amount_paid) + parseFloat(remainingAmount);
    const newBalance = parseFloat(partPayment.total_amount) - newAmountPaid;

    await partPayment.update({
      amount_paid: newAmountPaid,
      balance: newBalance,
      payment_status: newBalance <= 0 ? 'completed' : 'partial',
      updated_at: new Date()
    });

    // Update the booking status if payment is completed
    if (newBalance <= 0) {
      await HotelBooking.update(
        { 
          status: 'success',
          is_part_payment: false,
          amount_paid: newAmountPaid,
          balance: 0
        },
        { where: { reference_id: partPayment.reference_id } }
      );
    } else {
      await HotelBooking.update(
        { 
          amount_paid: newAmountPaid,
          balance: newBalance
        },
        { where: { reference_id: partPayment.reference_id } }
      );
    }

    return partPayment;
  }

  async delete(id) {
    const partPayment = await this.findById(id);
    if (!partPayment) {
      throw new Error('Part payment not found');
    }
    await partPayment.destroy();
  }
}

module.exports = new PartPaymentRepository();

