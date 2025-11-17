import { Platform } from 'react-native';

// For Android emulator: use 10.0.2.2 (which maps to localhost on host machine)
// For Android physical device: use your computer's local IP (e.g., 192.168.1.X)
// For iOS simulator: use localhost
const getDevApiUrl = () => {
  if (Platform.OS === 'android') {
    // Android emulator maps 10.0.2.2 to host machine's localhost
    return 'http://10.0.2.2:8000';
    
    // If using physical Android device, uncomment this and replace with your computer's IP:
    // return 'http://192.168.1.XXX:8000';
  }
  return 'http://localhost:8000';
};

const API_BASE_URL = __DEV__ 
  ? getDevApiUrl()
  : 'https://badger-cards-api.onrender.com';

export const config = {
  apiBaseUrl: API_BASE_URL,
  pollInterval: 2000,
  maxAttempts: 5,
};

export default config;

