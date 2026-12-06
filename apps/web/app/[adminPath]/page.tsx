import { redirect } from "next/navigation";

export default function AdminRootRedirect({ params }: { params: { adminPath: string } }) {
  redirect(`/${params.adminPath}/dashboard`);
}
