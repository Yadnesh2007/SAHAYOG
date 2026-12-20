import React, { createContext, useContext, useState, useEffect } from 'react';
import { MOCK_CUSTOMER, MOCK_WORKERS, MOCK_ADMIN } from '../data/mockData';
import { INITIAL_MAINTENANCE_REMINDERS } from '../data/servicesData';
import { rankWorkersForBooking } from '../utils/matchingAlgorithm';

const AppStateContext = createContext();

export function AppStateProvider({ children }) {
  // Global Role for 1-click switcher: CUSTOMER, WORKER_RAHUL, WORKER_AMIT, ADMIN
  const [activeRole, setActiveRole] = useState(() => {
    return localStorage.getItem('coopgig_role') || 'CUSTOMER';
  });

  // Current logged in user object
  const getCurrentUser = () => {
    switch (activeRole) {
      case 'WORKER_RAHUL':
        return { ...MOCK_WORKERS[0], roleKey: 'WORKER_RAHUL' };
      case 'WORKER_AMIT':
        return { ...MOCK_WORKERS[1], roleKey: 'WORKER_AMIT' };
      case 'ADMIN':
        return { ...MOCK_ADMIN, roleKey: 'ADMIN' };
      case 'CUSTOMER':
      default:
        return { ...MOCK_CUSTOMER, roleKey: 'CUSTOMER' };
    }
  };

  // Workers state (allows real-time rating updates, workload updates, earnings)
  const [workers, setWorkers] = useState(() => {
    const saved = localStorage.getItem('coopgig_workers');
    return saved ? JSON.parse(saved) : MOCK_WORKERS;
  });

  // Bookings list state
  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem('coopgig_bookings');
    if (saved) return JSON.parse(saved);
    // Initial pre-seeded booking in progress for immediate inspection
    return [
      {
        id: 'b-demo-01',
        customerId: MOCK_CUSTOMER.id,
        customerName: MOCK_CUSTOMER.name,
        customerAddress: MOCK_CUSTOMER.address,
        serviceId: 's1',
        serviceName: 'Electrical Repair',
        serviceCategory: 'Electrical',
        problemDescription: 'Power outlet damaged with burnt smell in master bedroom',
        neighborhood: 'Pimpri',
        customerLat: 18.6279,
        customerLon: 73.8010,
        bookingDate: '2026-09-03',
        bookingTime: '18:30',
        priority: 'NORMAL',
        status: 'ACCEPTED', // Confirmed demo booking
        primaryWorker: MOCK_WORKERS[0], // Rahul
        backupWorker: MOCK_WORKERS[1],  // Amit
        assignedWorkerId: MOCK_WORKERS[0].id,
        estimatedPrice: 450,
        matchingScore: 94,
        etaMinutes: 12,
        createdAt: new Date().toISOString(),
        proof: null,
        rating: null,
      }
    ];
  });

  // Maintenance Reminders
  const [maintenanceReminders, setMaintenanceReminders] = useState(() => {
    const saved = localStorage.getItem('coopgig_reminders');
    return saved ? JSON.parse(saved) : INITIAL_MAINTENANCE_REMINDERS;
  });

  // Real-time notification toasts feed
  const [notifications, setNotifications] = useState(() => [
    {
      id: 'notif-init',
      title: 'Welcome to Sahayog',
      message: 'Cooperative Household & Community Services platform ready for demonstration.',
      type: 'info',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ]);

  // Persist states
  useEffect(() => {
    localStorage.setItem('coopgig_role', activeRole);
  }, [activeRole]);

  useEffect(() => {
    localStorage.setItem('coopgig_workers', JSON.stringify(workers));
  }, [workers]);

  useEffect(() => {
    localStorage.setItem('coopgig_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('coopgig_reminders', JSON.stringify(maintenanceReminders));
  }, [maintenanceReminders]);

  // Add notification
  const addNotification = (title, message, type = 'info') => {
    const newNotif = {
      id: `notif-${Date.now()}-${Math.random()}`,
      title,
      message,
      type,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setNotifications(prev => [newNotif, ...prev.slice(0, 9)]);
  };

  const dismissNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // 1. CREATE BOOKING WITH SMART MATCHING
  const createBooking = (bookingInput) => {
    const {
      service,
      problemDescription,
      neighborhood,
      customerLat,
      customerLon,
      priority = 'NORMAL',
      customPrice,
    } = bookingInput;

    const isEmergency = priority === 'EMERGENCY';

    // Run Smart Cooperative Algorithm
    const matchResult = rankWorkersForBooking(workers, {
      serviceCategory: service.category,
      customerLat,
      customerLon,
      isEmergency,
    });

    const primary = matchResult.primaryWorker?.worker || workers[0];
    const backup = matchResult.backupWorker?.worker || workers[1];
    const score = matchResult.primaryWorker?.compositeScore || 90;
    const eta = matchResult.primaryWorker?.etaMinutes || 15;

    const newBooking = {
      id: `b-${Date.now()}`,
      customerId: MOCK_CUSTOMER.id,
      customerName: MOCK_CUSTOMER.name,
      customerAddress: `${neighborhood} Resident, Pune`,
      serviceId: service.id,
      serviceName: service.name,
      serviceCategory: service.category,
      problemDescription,
      neighborhood,
      customerLat,
      customerLon,
      bookingDate: new Date().toISOString().split('T')[0],
      bookingTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      priority,
      status: 'MATCHED',
      primaryWorker: primary,
      backupWorker: backup,
      assignedWorkerId: primary.id,
      estimatedPrice: customPrice || service.basePrice,
      matchingScore: score,
      etaMinutes: eta,
      createdAt: new Date().toISOString(),
      matchBreakdown: matchResult.primaryWorker?.breakdown,
      backupBreakdown: matchResult.backupWorker?.breakdown,
      proof: null,
      rating: null,
    };

    setBookings(prev => [newBooking, ...prev]);

    addNotification(
      isEmergency ? '🚨 Emergency Request Dispatched' : '🎯 Smart Match Found',
      `Assigned ${primary.name} (${score}% match, ${matchResult.primaryWorker?.distanceKm} km). Backup: ${backup.name}.`,
      isEmergency ? 'emergency' : 'success'
    );

    return newBooking;
  };

  // 2. WORKER ACCEPTS BOOKING
  const acceptBooking = (bookingId, workerId) => {
    setBookings(prev =>
      prev.map(b => {
        if (b.id === bookingId) {
          return { ...b, status: 'ACCEPTED' };
        }
        return b;
      })
    );

    // Increment worker current workload
    setWorkers(prev =>
      prev.map(w => {
        if (w.id === workerId) {
          return { ...w, current_workload: w.current_workload + 1 };
        }
        return w;
      })
    );

    addNotification(
      '✅ Booking Accepted',
      'Worker confirmed request. Customer has been notified with live ETA.',
      'success'
    );
  };

  // 3. WORKER DECLINES BOOKING -> AUTOMATED BACKUP FAILOVER
  const declineBooking = (bookingId) => {
    let backupAssigned = null;

    setBookings(prev =>
      prev.map(b => {
        if (b.id === bookingId) {
          backupAssigned = b.backupWorker;
          return {
            ...b,
            status: 'REASSIGNED',
            assignedWorkerId: b.backupWorker.id,
            declineReason: 'Primary worker simulated conflict/delay',
            reassignedAt: new Date().toISOString(),
          };
        }
        return b;
      })
    );

    addNotification(
      '⚠️ Failover Triggered: Backup Worker Assigned',
      `Primary worker unavailable. System auto-reassigned ${backupAssigned?.name || 'Amit Sharma'} (${backupAssigned?.rating}⭐) with zero downtime!`,
      'warning'
    );
  };

  // 4. START SERVICE
  const startService = (bookingId) => {
    setBookings(prev =>
      prev.map(b => {
        if (b.id === bookingId) {
          return { ...b, status: 'IN_PROGRESS' };
        }
        return b;
      })
    );
    addNotification('⚡ Service In Progress', 'Technician has arrived at premises and commenced work.', 'info');
  };

  // 5. COMPLETE SERVICE WITH BEFORE/AFTER PROOF
  const completeService = (bookingId, proofData) => {
    setBookings(prev =>
      prev.map(b => {
        if (b.id === bookingId) {
          return {
            ...b,
            status: 'COMPLETED',
            proof: {
              ...proofData,
              uploadedAt: new Date().toISOString(),
              geostampLat: b.customerLat,
              geostampLon: b.customerLon,
              verifiedByCustomer: false,
            },
          };
        }
        return b;
      })
    );

    // Add earnings to the worker
    const booking = bookings.find(b => b.id === bookingId);
    if (booking) {
      setWorkers(prev =>
        prev.map(w => {
          if (w.id === booking.assignedWorkerId) {
            return {
              ...w,
              earningsToday: (w.earningsToday || 0) + (booking.estimatedPrice || 450),
              current_workload: Math.max(0, w.current_workload - 1),
            };
          }
          return w;
        })
      );
    }

    addNotification(
      '📸 Proof Uploaded & Completed',
      'Before & After photos logged. Customer can now inspect and verify work.',
      'success'
    );
  };

  // 6. CUSTOMER RATES WORKER & VERIFIES PROOF
  const rateService = (bookingId, ratingValue, reviewComment, cooperativeTag = 'Fair & Punctual') => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return;

    setBookings(prev =>
      prev.map(b => {
        if (b.id === bookingId) {
          return {
            ...b,
            status: 'RATED',
            rating: {
              stars: ratingValue,
              review: reviewComment,
              tag: cooperativeTag,
              ratedAt: new Date().toISOString(),
            },
            proof: b.proof ? { ...b.proof, verifiedByCustomer: true } : null,
          };
        }
        return b;
      })
    );

    // Update worker rating dynamically using mathematical formula
    setWorkers(prev =>
      prev.map(w => {
        if (w.id === booking.assignedWorkerId) {
          const newCount = (w.totalRatingsCount || 0) + 1;
          const newAvg = ((w.rating * w.totalRatingsCount) + ratingValue) / newCount;
          const roundedRating = Math.round(newAvg * 100) / 100;
          
          // Boost cooperative score slightly for positive rating
          const bonus = ratingValue >= 4 ? 0.5 : -1.0;
          const newCoopScore = Math.min(99.0, Math.max(60.0, (w.cooperative_score || 90) + bonus));

          return {
            ...w,
            rating: roundedRating,
            totalRatingsCount: newCount,
            totalCompletedJobs: (w.totalCompletedJobs || 0) + 1,
            cooperative_score: Math.round(newCoopScore * 10) / 10,
          };
        }
        return w;
      })
    );

    addNotification(
      '⭐ Rating Submitted',
      `Thank you! Feedback recorded. Worker's updated cooperative score: +0.5 boost.`,
      'success'
    );
  };

  // 7. BILL SPLITTING ACTION
  const splitBookingBill = (bookingId, splitDetails) => {
    setBookings(prev =>
      prev.map(b => {
        if (b.id === bookingId) {
          return {
            ...b,
            billSplit: splitDetails,
          };
        }
        return b;
      })
    );
    addNotification('💸 Bill Split Configured', 'Share links and UPI QR code generated for flatmates.', 'info');
  };

  // 8. 1-CLICK MAINTENANCE RE-BOOKING
  const bookMaintenanceReminder = (reminderId) => {
    const reminder = maintenanceReminders.find(r => r.id === reminderId);
    if (!reminder) return null;

    // Create immediate booking
    const newBooking = createBooking({
      service: {
        id: reminder.serviceId,
        name: reminder.serviceName,
        category: reminder.serviceName.includes('AC') ? 'Appliance Repair' : 'Plumbing',
        basePrice: reminder.estimatedCost,
      },
      problemDescription: `Preventive Maintenance: ${reminder.title}`,
      neighborhood: 'Pimpri',
      customerLat: MOCK_CUSTOMER.latitude,
      customerLon: MOCK_CUSTOMER.longitude,
      priority: 'NORMAL',
    });

    // Mark reminder as scheduled
    setMaintenanceReminders(prev =>
      prev.map(r => (r.id === reminderId ? { ...r, status: 'SCHEDULED' } : r))
    );

    return newBooking;
  };

  // Reset demo
  const resetDemoData = () => {
    localStorage.removeItem('coopgig_workers');
    localStorage.removeItem('coopgig_bookings');
    localStorage.removeItem('coopgig_reminders');
    setWorkers(MOCK_WORKERS);
    setMaintenanceReminders(INITIAL_MAINTENANCE_REMINDERS);
    setBookings([
      {
        id: 'b-demo-01',
        customerId: MOCK_CUSTOMER.id,
        customerName: MOCK_CUSTOMER.name,
        customerAddress: MOCK_CUSTOMER.address,
        serviceId: 's1',
        serviceName: 'Electrical Repair',
        serviceCategory: 'Electrical',
        problemDescription: 'Power outlet damaged with burnt smell in master bedroom',
        neighborhood: 'Pimpri',
        customerLat: 18.6279,
        customerLon: 73.8010,
        bookingDate: '2026-09-03',
        bookingTime: '18:30',
        priority: 'NORMAL',
        status: 'ACCEPTED',
        primaryWorker: MOCK_WORKERS[0],
        backupWorker: MOCK_WORKERS[1],
        assignedWorkerId: MOCK_WORKERS[0].id,
        estimatedPrice: 450,
        matchingScore: 94,
        etaMinutes: 12,
        createdAt: new Date().toISOString(),
        proof: null,
        rating: null,
      }
    ]);
    addNotification('🔄 Demo Reset', 'Default personas, workers, and ratings restored.', 'info');
  };

  return (
    <AppStateContext.Provider
      value={{
        activeRole,
        setActiveRole,
        currentUser: getCurrentUser(),
        workers,
        bookings,
        maintenanceReminders,
        notifications,
        addNotification,
        dismissNotification,
        createBooking,
        acceptBooking,
        declineBooking,
        startService,
        completeService,
        rateService,
        splitBookingBill,
        bookMaintenanceReminder,
        resetDemoData,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components
export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) throw new Error('useAppState must be used within an AppStateProvider');
  return context;
}
