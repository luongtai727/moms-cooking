import Navbar from '../components/public/Navbar';
import Hero from '../components/public/Hero';
import HouseFavorites from '../components/public/HouseFavorites';
import IronGrill from '../components/public/IronGrill';
import BentoBox from '../components/public/BentoBox';
import SizzlingPlates from '../components/public/SizzlingPlates';
import SeafoodBoil from '../components/public/SeafoodBoil';
import FriedBaskets from '../components/public/FriedBaskets';
import SpecialRice from '../components/public/SpecialRice';
import Drinks from '../components/public/Drinks';
import FullMenu from '../components/public/FullMenu';
import Gallery from '../components/public/Gallery';
import AboutUs from '../components/public/AboutUs';
import Contact from '../components/public/Contact';
import Footer from '../components/public/Footer';

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <HouseFavorites />
        <IronGrill />
        <BentoBox />
        <SizzlingPlates />
        <SeafoodBoil />
        <FriedBaskets />
        <SpecialRice />
        <Drinks />
        <FullMenu />
        <Gallery />
        <AboutUs />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
