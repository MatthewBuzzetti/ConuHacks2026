export const config = {
  LAPTOP_IP: 'cyclotomic-jenny-flameproof.ngrok-free.dev',  // Your ngrok URL
  LAPTOP_PORT: 443,
  USE_MOCK_DATA: false,
};

export const getServerUrl = () => {
  return `https://${config.LAPTOP_IP}`;  // HTTPS for ngrok
};