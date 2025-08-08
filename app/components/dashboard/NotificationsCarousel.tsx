"use client";

import { useState, useEffect } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";

interface NotificationsCarouselProps {
  isLoading?: boolean;
}

export default function NotificationsCarousel({
  isLoading = false,
}: NotificationsCarouselProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!api) {
      return;
    }

    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap() + 1);

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap() + 1);
    });
  }, [api]);

  if (isLoading) {
    return (
      <div>
        <Skeleton className="h-20 w-full rounded-lg mb-4" />
        <div className="flex justify-center mt-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="w-2 h-2 mx-1 rounded-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <Carousel
      setApi={setApi}
      opts={{
        loop: true,
      }}
    >
      <CarouselContent>
        {Array.from({ length: 5 }).map((_, index) => (
          <CarouselItem key={index}>
            <Card className="flex flex-row p-3">
              <Image
                src="/icons/notification.png"
                alt="Notification"
                width={39}
                height={39}
                className="object-cover pointer-events-none"
              />
              <div className="space-y-0.5">
                <h3 className="font-sans font-semibold text-base text-black">
                  Notification
                </h3>
                <p className="text-sm font-poppins text-black">
                  Stay updated on your transactions.
                </p>
              </div>
            </Card>
          </CarouselItem>
        ))}
      </CarouselContent>
      {/* Render dots for carousel navigation */}
      <div className="flex justify-center mt-4">
        {Array.from({ length: count }).map((_, index) => (
          <button
            key={index}
            onClick={() => api?.scrollTo(index)}
            className={`size-1.5 mx-0.5 rounded-full ${
              current === index + 1 ? "bg-blue-600" : "bg-gray-300"
            }`}
          />
        ))}
      </div>
    </Carousel>
  );
}
