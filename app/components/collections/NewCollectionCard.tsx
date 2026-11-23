import { Link } from '@remix-run/react';
import { PLACEHOLDER_IMAGE } from '~/constants';

interface NewCollectionCardProps {
  slug: string;
  title: string;
  imageURL: string;
}

const NewCollectionCard = ({
  slug,
  title,
  imageURL,
}: NewCollectionCardProps) => {
  return (
    <Link
      to={`/collections/${slug}`}
      className="flex flex-col items-center space-y-2 px-1 sm:px-3"
    >
      <div className="w-20 h-20 min-[400px]:w-24 min-[400px]:h-24 sm:w-32 sm:h-32 lg:w-36 lg:h-36 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center overflow-hidden">
        <img
          src={imageURL ?? PLACEHOLDER_IMAGE}
          alt={title}
          className="size-full object-cover"
        />
      </div>
      <h3 className="text-xs sm:text-base text-center text-gray-700 line-clamp-2">
        {title}
      </h3>
    </Link>
  );
};

export default NewCollectionCard;
