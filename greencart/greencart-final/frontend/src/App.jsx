import GreenCart from './components/GreenCart.jsx';
import Toast from './components/Toast.jsx';

// The Green Cart website. Pages, styles and photos are the same files the
// plain index.html uses (css/style.css, js/app.js, js/photos.js, img/), so
// the React version looks and works exactly the same.
export default function App() {
  return (
    <>
      <GreenCart />
      <Toast />
    </>
  );
}
