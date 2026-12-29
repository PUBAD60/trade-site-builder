import { drawing } from '../../lib/wall';
export const getStaticPaths = () => ['double-hung', 'casement', 'awning', 'sliding', 'picture', 'bay-bow'].map((kind) => ({ params: { kind } }));
export const GET = ({ params }: { params: { kind: string } }) => new Response(drawing(params.kind), { headers: { 'content-type': 'image/svg+xml' } });
