import vikeReact from 'vike-react/config';
export default {
  meta: {
    Page: {
      env: {
        server: true,
        client: true
      }
    }
  }, 
  extends: [vikeReact],
  title: 'Molrat',
  favicon: '/logos/logo4.png',
};