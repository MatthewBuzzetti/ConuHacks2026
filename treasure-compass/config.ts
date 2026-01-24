export const config = {
  // REPLACE THIS with your laptop's actual IP address
  // Your teammate will give you this (looks like 192.168.1.XXX)
  LAPTOP_IP: '192.168.1.100', // ⚠️ CHANGE THIS
  LAPTOP_PORT: 5000,
  
  // For testing without backend, set this to true
  USE_MOCK_DATA: true, // Set to false when backend is ready
};

export const getServerUrl = () => {
  return `http://${config.LAPTOP_IP}:${config.LAPTOP_PORT}`;
};