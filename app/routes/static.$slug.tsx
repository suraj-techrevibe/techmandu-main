import { data, useLoaderData } from 'react-router';
import { LoaderFunctionArgs } from 'react-router';
import Container from '~/components/Container';
import { CustomBreadCrumb } from '~/components/CustomBreadCrumb';
import NotFoundPage from '~/components/NotFoundPage';
import { RichText } from '~/components/RichText';
import { getStaticPage } from '~/providers/pages/pages';

export async function loader({ params }: LoaderFunctionArgs) {
  try {
    const pageDetails = await getStaticPage(params.slug!);
    if (pageDetails) return { pageDetails };
  } catch (e) {
    // Vendure answers an unknown slug with ENTITY_NOT_FOUND; anything else is a real failure.
    if (!String(e).includes('ENTITY_NOT_FOUND')) throw e;
  }
  return data({ pageDetails: null }, { status: 404 });
}

const StaticPages = () => {
  const { pageDetails } = useLoaderData<typeof loader>();
  if (!pageDetails) return <NotFoundPage />;

  return (
    <Container className="my-12">
      <CustomBreadCrumb
        items={[
          { name: pageDetails?.title!, href: `/static/${pageDetails?.slug}` },
        ]}
      />
      <div className="mb-8"></div>
      <RichText content={pageDetails?.content || ''} />
    </Container>
  );
};

export default StaticPages;
