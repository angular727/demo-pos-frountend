// Production environment
// TODO: Vercel/hosting pe backend deploy karne ke baad neeche wala URL
//       apne live backend ke URL se badal dein, e.g.
//       baseURL: 'https://your-backend.vercel.app/pos/'
export const environment = {
  production: true,

  baseURL: 'http://localhost:5000/pos/',

  firebase: {
    apiKey: "AIzaSyDkVZSuW5ZjdbrXWeYbjNWlmNwPnx4Li08",
    authDomain: "eb-store-189a5.firebaseapp.com",
    projectId: "eb-store-189a5",
    storageBucket: "eb-store-189a5.firebasestorage.app",
    messagingSenderId: "1043844041539",
    appId: "1:1043844041539:web:f36555f980f427c64d3df6"
  },
};
