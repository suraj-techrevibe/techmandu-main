import { Link } from '@remix-run/react';
import BagIcon from '~/assets/icons/techcoins/BagIcon';
import AccountIcon from '~/assets/icons/techcoins/AccountIcon';
import VisitIcon from '~/assets/icons/techcoins/VisitIcon';
import ReferIcon from '~/assets/icons/techcoins/ReferIcon';
import ShippingIcon from '~/assets/icons/techcoins/ShippingIcon';
import DiscountIcon from '~/assets/icons/techcoins/DiscountIcon';
import Discount2Icon from '~/assets/icons/techcoins/Discount2Icon';

const data1 = [
  {
    title: 'Make a purchase',
    desc: '10 Tech Coins per  Rs 5',
    icon: BagIcon,
  },
  {
    title: 'Create an account',
    desc: '25 Tech Coins',
    icon: AccountIcon,
  },
  {
    title: 'Visit',
    desc: '25 points',
    icon: VisitIcon,
  },
  {
    title: 'Refer a friend',
    desc: '10 Tech Coins',
    icon: ReferIcon,
  },
];
const data2 = [
  {
    title: 'Free shipping',
    desc: '1,000 Coins',
    icon: ShippingIcon,
  },
  {
    title: '$5 discount',
    desc: '500 Coins',
    icon: DiscountIcon,
  },
  {
    title: '10% discount',
    desc: '500 Coins',
    icon: Discount2Icon,
  },
];

const UserNotLoggedIn = () => {
  return (
    <div className="px-3 sm:px-4 lg:px-5">
      <div className="flex items-center justify-center flex-col">
        <h2 className="font-outfit text-[#253574] font-normal text-xl lg:text-3xl text-center">
          Loyalty & Rewards
        </h2>
        <p className="my-4 sm:my-5 text-center font-outfit text-sm text-[#555555] max-w-[450px] px-1">
          Join Tech Coins and get rewarded while you shop. You'll get 25 points
          for signing up. What are you waiting for?
        </p>
        <Link
          to="/sign-in"
          className="text-white text-sm sm:text-base font-outfit bg-[#253574] rounded-[3px] py-2 px-4 sm:py-[7px] sm:px-[18px] hover:bg-[#1a2654]"
        >
          Sign Up
        </Link>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 lg:gap-10 mt-6 sm:mt-8 lg:mt-10">
        <div className="bg-[#00000033] w-full h-[1px] rounded-sm" />
        <h3 className="text-center text-lg sm:text-xl lg:text-2xl font-outfit text-[#000000] w-full max-w-min whitespace-nowrap shrink-0">
          Earn Tech Coins
        </h3>
        <div className="bg-[#00000033] w-full h-[1px] rounded-sm" />
      </div>
      <div className="mt-5 sm:mt-6 lg:mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-5">
        {data1.map((item) => (
          <div
            key={item.title}
            className="flex flex-col items-center justify-center gap-2 sm:gap-[10px] border border-[#2535744D] rounded-[6px] py-5 px-4 sm:py-6 sm:px-5 lg:py-[30px] lg:px-[20px]"
          >
            <item.icon />
            <h3 className="text-sm sm:text-base lg:text-[17px] lg:leading-[30px] font-outfit text-black text-center">
              {item.title}
            </h3>
            <p className="text-xs sm:text-sm lg:text-[16px] lg:leading-[28px] font-outfit text-[#777777] text-center">
              {item.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 sm:gap-4 lg:gap-10 mt-6 sm:mt-8 lg:mt-10">
        <div className="bg-[#00000033] w-full h-[1px] rounded-sm" />
        <h3 className="text-center text-lg sm:text-xl lg:text-2xl font-outfit text-[#000000] w-full max-w-min whitespace-nowrap shrink-0">
          Rewards
        </h3>
        <div className="bg-[#00000033] w-full h-[1px] rounded-sm" />
      </div>
      <div className="mt-5 sm:mt-6 lg:mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-5">
        {data2.map((item) => (
          <div
            key={item.title}
            className="flex flex-col items-center justify-center gap-2 sm:gap-[10px] border border-[#2535744D] rounded-[6px] py-5 px-4 sm:py-6 sm:px-5 lg:py-[30px] lg:px-[20px]"
          >
            <item.icon />
            <h3 className="text-sm sm:text-base lg:text-[17px] lg:leading-[30px] font-outfit text-black text-center">
              {item.title}
            </h3>
            <p className="text-xs sm:text-sm lg:text-[16px] lg:leading-[28px] font-outfit text-[#777777] text-center">
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserNotLoggedIn;
