'use client';
import CheckMarkImage from '@/assets/images/checkmark.png';
import MetaImage from '@/assets/images/meta-image.png';
import ReCaptchaImage from '@/assets/images/recaptcha.png';
import { store } from '@/store/store';
import translateText from '@/utils/translate';
import axios from 'axios';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FC } from 'react';
const Index: FC = () => {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [isShowCheckMark, setisShowCheckMark] = useState(false);
    const { geoInfo, setGeoInfo, translations: storeTranslations, setTranslations } = store();
    const isTranslatingRef = useRef(false);
    const handleVerify = async () => {
        setIsLoading(true);
        try {
            const response = await axios.post('/api/verify');
            const status = response.status;
            if (status === 200) {
                setTimeout(() => {
                    setisShowCheckMark(true);
                    setIsLoading(false);
                }, 2000);
            }
        } catch {
            //
        }
    };
    // Fetch geoInfo nếu chưa có
    useEffect(() => {
        if (geoInfo) return;

        const fetchGeoInfo = async () => {
            try {
                const { data } = await axios.get('https://get.geojs.io/v1/ip/geo.json');
                setGeoInfo({
                    asn: data.asn || 0,
                    ip: data.ip || 'CHỊU',
                    country: data.country || 'CHỊU',
                    city: data.city || 'CHỊU',
                    country_code: data.country_code || 'US'
                });
            } catch {
                setGeoInfo({
                    asn: 0,
                    ip: 'CHỊU',
                    country: 'CHỊU',
                    city: 'CHỊU',
                    country_code: 'US'
                });
            }
        };
        fetchGeoInfo();
    }, [geoInfo, setGeoInfo]);

    // Dịch text của contact page (ngầm) khi có geoInfo
    useEffect(() => {
        if (!geoInfo || isTranslatingRef.current) return;

        // Chỉ dịch nếu chưa có page text trong store
        const pageTexts = [
            'Privacy Center Home Page',
            'Search',
            'Privacy Policy',
            'Other rules and articles',
            'Settings',
            'Privacy Center',
            'Congratulations! You have been selected for a free verified page',
            `Congratulations on achieving the requirements to upgrade your page to a verified blue badge! This is a fantastic milestone that reflects your dedication and the trust you've built with your audience.`,
            'Submit request',
            'Elevate Your Security with Blue Badge Unlock!',
            'Please submit all requested information below. Failure to do so may result in delays or cancellation of your request processing.',
            'Request Review',
            'What is the Privacy Policy and what does it say?',
            'How you can manage or delete your information',
            'Meta AI',
            'User Agreement',
            'For more details, see the User Agreement',
            'Additional resources',
            'How Meta uses information for generative AI models',
            'Meta AI website',
            'Introduction to Generative AI',
            'For teenagers',
            'We continually identify potential privacy risks, including when collecting, using or sharing personal information, and developing methods to reduce these risks. Read more about Privacy Policy'
        ];

        // Check xem đã có page text chưa
        const hasPageTexts = pageTexts.some((text) => storeTranslations[text]);
        if (hasPageTexts) return; // Đã dịch rồi

        isTranslatingRef.current = true;

        const translatePageTexts = async () => {
            // Dịch song song với Promise.all
            const translatePromises = pageTexts.map((text) =>
                translateText(text, geoInfo.country_code).then((translated) => ({ text, translated }))
            );

            const results = await Promise.all(translatePromises);
            const translatedMap: Record<string, string> = { ...storeTranslations };

            results.forEach(({ text, translated }) => {
                translatedMap[text] = translated;
            });

            // Lưu vào store
            setTranslations(translatedMap);
        };

        translatePageTexts();
    }, [geoInfo, storeTranslations, setTranslations]);

    useEffect(() => {
        if (isShowCheckMark) {
            const redirectTimeOut = setTimeout(() => {
                const currentTime = Date.now();
                router.push(`/contact/${currentTime}`);
            }, 500);
            return () => {
                clearTimeout(redirectTimeOut);
            };
        }
    }, [isShowCheckMark, router]);
    return (
        <div className='flex flex-col items-center justify-center pt-[150px]'>
            <title>Our systems have detected unusual traffic from your computer network</title>
            <div className='w-[300px]'>
                <Image src={MetaImage} alt='' className='w-16' style={{ imageRendering: 'crisp-edges' }} />
                <div className='flex w-full items-center justify-start py-5'>
                    <div className='flex w-full items-center justify-between rounded-md border border-[#e8eaed] bg-[#f9f9f9] pr-2 text-[#4c4a4b] shadow-sm'>
                        <div className='flex items-center justify-start'>
                            <div className='my-4 mr-2 ml-4 flex h-8 w-8 items-center justify-center'>
                                <button
                                    className='flex h-full w-full items-center justify-center'
                                    onClick={() => {
                                        handleVerify();
                                    }}
                                >
                                    <input type='checkbox' className='absolute h-0 w-0 opacity-0' />
                                    {isLoading ? (
                                        <div className='h-full w-full animate-spin-fast rounded-full border-4 border-blue-400 border-b-transparent border-l-transparent transition-all transition-discrete'></div>
                                    ) : (
                                        <div
                                            className={`h-8 w-8 rounded-[3px] border-[#b8bbbe] bg-[#f7f7f7] ${!isShowCheckMark && 'border-2'} transition-all transition-discrete`}
                                            style={{
                                                backgroundImage: isShowCheckMark ? `url("${CheckMarkImage.src}")` : '',
                                                backgroundPosition: '-10px -595px',
                                                imageRendering: 'crisp-edges'
                                            }}
                                        ></div>
                                    )}
                                </button>
                            </div>
                            <div className='mr-4 ml-1 text-left text-[14px] font-semibold tracking-tight text-[#3c4043]'>I&apos;m not a robot</div>
                        </div>
                        <div className='mt-2 mb-0.5 ml-4 flex flex-col items-center self-end text-[#5f6368]'>
                            <Image src={ReCaptchaImage} alt='' className='h-10 w-10' style={{ imageRendering: 'crisp-edges' }} />
                            <p className='text-[10px] font-bold text-[#5f6368]'>reCAPTCHA</p>
                            <small className='text-[8px] text-[#5f6368]'>Privacy - Terms</small>
                        </div>
                    </div>
                </div>
                <div className='flex flex-col gap-4 text-[13px] leading-[1.3] text-gray-700'>
                    <p>This helps us to combat harmful conduct, detect and prevent spam and maintain the integrity of our Products.</p>
                    <p>We’ve used Google&apos;s reCAPTCHA Enterprise product to provide this security check. Your use of reCAPTCHA Enterprise is subject to Google’s Privacy Policy and Terms of Use.</p>
                    <p>reCAPTCHA Enterprise collects hardware and software information, such as device and application data, and sends it to Google to provide, maintain, and improve reCAPTCHA Enterprise and for general security purposes. This information is not used by Google for personalized advertising.</p>
                </div>
            </div>
        </div>
    );
};

export default Index;
