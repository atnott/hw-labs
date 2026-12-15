-- По таблице clients из прошлого задания подсчитайте
-- a) общее количество записей (клиентов)
select count(*) from clients; -- 378

-- б) количество клиентов старше 1990 года
select count(*) from clients
where year(dbirth) < 1990; -- 332

-- в) количество клиентов с именем Thomas, Barbara, Willie (по каждому из имен);
select name, count(*) from clients
group by name
having name in ("Thomas", "Barbara", "Willie"); -- 2, 5, 1

-- Подсчитайте сколько клиентов
-- а) по каждому году рождения,
select year(dbirth), count(*) from clients
group by year(dbirth)
order by year(dbirth);
-- '6, 1, 6, 3, 5, 9, 6, 7, 2, 4, 4, 5, 5, 5, 3, 5, 6, 4, 7, 3, 8, 5, 4, 5, 10, 5, 6, 5, 4, 2, 7, 5, 6, 5, 8, 4, 12, 10, 4, 6, 5, 12, 9, 5, 6, 5, 5, 4, 7, 3, 8, 9, 4, 4, 7, 7, 3, 6, 6, 2, 4, 5, 6, 2, 2, 10, 6, 5, 4'

-- б) по году рождения среди мужчин и женщин;
select year(dbirth), gender, count(*) from clients
group by year(dbirth), gender;

-- Подсчитайте количество клиентов рожденных по разным месяцам (например, в январе - 15, в феврале - 4, и т.д.);
select
	monthname(dbirth) as month_name,
	count(*)
from clients
group by monthname(dbirth);
-- January	33
-- November	31
-- August	37
-- March	31
-- February	28
-- July	36
-- October	27
-- April	36
-- September	27
-- June	27
-- December	26
-- May	39

-- Определите
-- а) средний возраст по всем клиентам,
select 
	avg(timestampdiff(year, dbirth, curdate())) as avg_age
from clients; -- 60.6746

-- б) минимальный возраст, в) максимальный возраст;
select
	min(timestampdiff(year, dbirth, curdate())) as avg_age
from clients; -- 27, 96

-- Перечислите уникальные имена клиентов, рожденных в соответствующие периоды: 1960-1969, 1970-1979, 1980-1989, 1990-1999;
select distinct name, lastname,
case
	when year(dbirth) between 1960 and 1969 then '1960-1969'
	when year(dbirth) between 1970 and 1979 then '1970-1979'
	when year(dbirth) between 1980 and 1989 then '1980-1989'
	when year(dbirth) between 1990 and 1999 then '1990-1999'
end as period
from clients
where year(dbirth) between 1960 and 1999;

-- Перечислите количество женщин и мужчин, рожденных в соответствующие периоды: 1940-1949, 1950-1959, 1960-1969, 1970-1979.
select
    case
        when year(dbirth) between 1940 and 1949 then '1940-1949'
        when year(dbirth) between 1950 and 1959 then '1950-1959'
        when year(dbirth) between 1960 and 1969 then '1960-1969'
        when year(dbirth) between 1970 and 1979 then '1970-1979'
    end as period,
    gender,
    count(*) as total
from clients
where year(dbirth) between 1940 and 1979
group by period, gender
order by period, gender;


table stats;
-- Сделайте подсчет суммы хитов и загрузок:
-- а) по каждому дню
select `date`, sum(hits) as cnt_hits, sum(loads) as cnt_loads
from stats
group by `date`;

-- б) по каждой стране
select country, sum(hits) as cnt_hits, sum(loads) as cnt_loads
from stats
group by country;

-- в) по каждому дню по каждой стране;
select `date`, country, sum(hits) as cnt_hits, sum(loads) as cnt_loads
from stats
group by `date`, country;

-- Вычислите среднее значение хитов: а) по дням, б) по странам
select `date`, avg(hits) as avg_hits
from stats
group by `date`;

select country, avg(hits) as avg_hits
from stats
group by country;

-- Вычислите среднее значение загрузок: а) по дням, б) по странам;
select `date`, avg(loads) as avg_loads
from stats
group by `date`;

select country, avg(loads) as avg_loads
from stats
group by country;

-- Определите максимальное и минимальное значение загрузок:
-- а) по дням, б) по странам;
select `date`, min(loads) as min_loads, max(loads) as max_loads
from stats
group by `date`;

select country, min(loads) as min_loads, max(loads) as max_loads
from stats
group by country;

-- Вычислите по каждому дню конверсию (отношение хитов к загрузкам);
with relshp as (
	select `date`, sum(hits) / sum(loads) as rlshp
	from stats
	group by `date`
	order by `date`
)
select * from relshp;

-- Найдите день с максимальной конверсией;
select `date`
from relshp
where rlshp = (select max(rlshp) from relshp); -- 2020-09-16

-- Найдите топ-5 стран с максимальной конверсией;
select country, sum(hits) / sum(loads) as rlshp
from stats
group by country
order by rlshp desc
limit 5;
