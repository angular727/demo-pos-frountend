// Development environment — local backend
export const environment = {
  production: false,

  // Local Express server (backend/bin/www -> PORT 5000)
  // baseURL: 'http://localhost:5000/pos/',
    baseURL: 'https://demo-pos-backend-ten.vercel.app/pos/',

  firebase: {
    apiKey: "AIzaSyDkVZSuW5ZjdbrXWeYbjNWlmNwPnx4Li08",
    authDomain: "eb-store-189a5.firebaseapp.com",
    projectId: "eb-store-189a5",
    storageBucket: "eb-store-189a5.firebasestorage.app",
    messagingSenderId: "1043844041539",
    appId: "1:1043844041539:web:f36555f980f427c64d3df6"
  },
};
