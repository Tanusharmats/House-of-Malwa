import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Shop from './pages/Shop.jsx'
import Product from './pages/Product.jsx'
import Recipes from './pages/Recipes.jsx'
import Recipe from './pages/Recipe.jsx'
import Story from './pages/Story.jsx'
import Stores from './pages/Stores.jsx'
import Faq from './pages/Faq.jsx'
import Checkout from './pages/Checkout.jsx'
import OrderConfirmed from './pages/OrderConfirmed.jsx'
import TrackOrder from './pages/TrackOrder.jsx'
import NotFound from './pages/NotFound.jsx'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="products/:slug" element={<Product />} />
          <Route path="recipes" element={<Recipes />} />
          <Route path="recipes/:slug" element={<Recipe />} />
          <Route path="our-story" element={<Story />} />
          <Route path="stores" element={<Stores />} />
          <Route path="faq" element={<Faq />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="order/:orderNo" element={<OrderConfirmed />} />
          <Route path="track-order" element={<TrackOrder />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  )
}
