const asynchandler = require("express-async-handler");
const partPaymentRepo = require("../repos/PartPayment-repo");
const HotelBooking = require("../models/HotelBooking");
const RoomNumber = require("../models/RoomNumbers");

const getAllPartPayments = asynchandler(async (req, res) => {
  const partPayments = await partPaymentRepo.findAll();
  return res.status(200).json({
    message: "Part payments fetched successfully",
    data: {
      partPayments
    }
  });
});

const getPartPaymentById = asynchandler(async (req, res) => {
  const partPayment = await partPaymentRepo.findById(req.params.id);
  if (!partPayment) {
    return res.status(404).json({
      message: "Part payment not found"
    });
  }
  return res.status(200).json({
    message: "Part payment fetched successfully",
    data: {
      partPayment
    }
  });
});

const completePartPayment = asynchandler(async (req, res) => {
  const { id } = req.params;
  const { remaining_amount } = req.body;

  if (!remaining_amount || remaining_amount <= 0) {
    return res.status(400).json({
      message: "Invalid payment amount"
    });
  }

  const partPayment = await partPaymentRepo.completePayment(id, remaining_amount);
  
  return res.status(200).json({
    message: "Payment completed successfully",
    data: {
      partPayment
    }
  });
});

const renderPartPaymentsPage = asynchandler(async (req, res) => {
  const partPayments = await partPaymentRepo.findAll();
  res.render('part-payments', {
    name: req.user.name,
    email: req.user.email,
    roleName: req.user.roleName,
    partPayments: partPayments
  });
});

const renderCompletePaymentPage = asynchandler(async (req, res) => {
  const partPayment = await partPaymentRepo.findById(req.query.id);
  if (!partPayment) {
    return res.redirect('/portal/part-payments');
  }
  res.render('complete-payment', {
    name: req.user.name,
    email: req.user.email,
    roleName: req.user.roleName,
    partPayment: partPayment
  });
});

module.exports = {
  getAllPartPayments,
  getPartPaymentById,
  completePartPayment,
  renderPartPaymentsPage,
  renderCompletePaymentPage
};

