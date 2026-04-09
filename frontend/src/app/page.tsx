'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getUser } from '@/lib/auth';

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    const user = getUser();
    if (!user) { router.replace('/login'); return; }
    router.replace(user.role === 'admin' ? '/dashboard/tasks' : '/dashboard/my-tasks');
  }, [router]);
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh' }}>
      <div style={{ width:32, height:32, border:'3px solid #6171f6', borderTopColor:'transparent', borderRadius:'50%' }} className="animate-spin" />
    </div>
  );
}
