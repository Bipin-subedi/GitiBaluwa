const { Server } = require('socket.io');

let io = null;

function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE']
    }
  });

  io.on('connection', (socket) => {
    // Join customer order room for real-time tracking updates
    socket.on('join:order_room', (orderId) => {
      socket.join(`order_${orderId}`);
    });

    // Join vendor room for new incoming order alerts
    socket.on('join:vendor_room', (vendorId) => {
      socket.join(`vendor_${vendorId}`);
    });

    // Join vehicle booking room
    socket.on('join:booking_room', (bookingId) => {
      socket.join(`booking_${bookingId}`);
    });

    socket.on('disconnect', () => {
      // socket disconnected
    });
  });

  console.log('✅ Real-time Socket.IO initialized');
  return io;
}

function getIO() {
  return io;
}

function emitOrderUpdate(orderId, data) {
  if (io) {
    io.to(`order_${orderId}`).emit('order:status_updated', data);
  }
}

function emitNewOrder(vendorId, data) {
  if (io) {
    io.to(`vendor_${vendorId}`).emit('vendor:new_order', data);
  }
}

function emitBookingUpdate(bookingId, data) {
  if (io) {
    io.to(`booking_${bookingId}`).emit('booking:status_updated', data);
  }
}

function emitNewBooking(vendorId, data) {
  if (io) {
    io.to(`vendor_${vendorId}`).emit('vendor:new_booking', data);
  }
}

module.exports = {
  initSocket,
  getIO,
  emitOrderUpdate,
  emitNewOrder,
  emitBookingUpdate,
  emitNewBooking
};
