const mapUser = (row) => ({
  id: row.id,
  email: row.email,
  firstName: row.first_name,
  lastName: row.last_name,
  role: row.role,
  isActive: row.is_active,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapCustomer = (row) => ({
  id: row.id,
  name: row.name,
  email: row.email,
  phone: row.phone,
  address: row.address,
  city: row.city,
  state: row.state,
  zipCode: row.zip_code,
  contactPerson: row.contact_person,
  isActive: row.is_active,
  extinguisherCount: row.extinguisher_count,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapExtinguisher = (row) => ({
  id: row.id,
  customerId: row.customer_id,
  customerName: row.customer_name,
  extinguisherCode: row.extinguisher_code,
  type: row.type,
  capacity: row.capacity,
  location: row.location,
  manufactureDate: row.manufacture_date,
  installationDate: row.installation_date,
  expiryDate: row.expiry_date,
  status: row.status,
  notes: row.notes,
  daysUntilExpiry: row.days_until_expiry,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

module.exports = { mapUser, mapCustomer, mapExtinguisher };
