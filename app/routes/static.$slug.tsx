import { useLoaderData } from "@remix-run/react";
import { DataFunctionArgs } from "@remix-run/server-runtime"
import { getStaticPage } from "~/providers/pages/pages";

export async function loader({ params, request }: DataFunctionArgs) {
  const pageDetails = await getStaticPage(params.slug!);
  return {
    pageDetails
  };
}

const StaticPages = () => {
  const { pageDetails } = useLoaderData<typeof loader>();

  return (
    <div className="flex items-center justify-center p-5 m-16">
      <div dangerouslySetInnerHTML={{ __html: pageDetails?.content! }} />
    </div>
  )
}

export default StaticPages